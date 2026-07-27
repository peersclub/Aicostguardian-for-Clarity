import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';
import { eventBroadcaster } from '@/lib/websocket/event-broadcaster';
import { createEvent } from '@/lib/websocket/collaboration-events';
import { getPusherServer } from '@/lib/pusher-config';
import { resendEmailService } from '@/lib/email/resend-email.service';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has access to the thread
    const thread = await prisma.aIThread.findUnique({
      where: {
        id: params.id,
        OR: [
          { userId: session.user.id },
          {
            collaborators: {
              some: {
                userId: session.user.id,
                acceptedAt: { not: null }
              }
            }
          }
        ]
      }
    });

    if (!thread) {
      return NextResponse.json(
        { error: 'Thread not found or insufficient permissions' },
        { status: 404 }
      );
    }

    // Get all collaborators for the thread
    const collaborators = await prisma.threadCollaborator.findMany({
      where: {
        threadId: params.id,
        acceptedAt: { not: null },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          }
        }
      },
      orderBy: {
        acceptedAt: 'desc',
      }
    });

    // Also include the thread owner as an admin collaborator
    const threadOwner = await prisma.user.findUnique({
      where: { id: thread.userId },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
      }
    });

    const allCollaborators = [
      ...(threadOwner ? [{
        id: 'owner',
        user: threadOwner,
        role: 'ADMIN' as const,
        joinedAt: thread.createdAt,
        isOwner: true,
      }] : []),
      ...collaborators.map(collab => ({
        id: collab.id,
        user: collab.user,
        role: collab.role,
        joinedAt: collab.acceptedAt,
        isOwner: false,
      }))
    ];

    return NextResponse.json({ collaborators: allCollaborators });
  } catch (error) {
    console.error('Failed to get collaborators:', error);
    return NextResponse.json(
      { error: 'Failed to get collaborators' },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { email, role = 'VIEWER' } = await req.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    // Check if user has permission to add collaborators (owner or admin)
    const thread = await prisma.aIThread.findUnique({
      where: {
        id: params.id,
        OR: [
          { userId: session.user.id },
          {
            collaborators: {
              some: {
                userId: session.user.id,
                role: 'ADMIN',
                acceptedAt: { not: null }
              }
            }
          }
        ]
      }
    });

    if (!thread) {
      return NextResponse.json(
        { error: 'Thread not found or insufficient permissions' },
        { status: 403 }
      );
    }

    // Get current user's organization
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { organizationId: true }
    });

    if (!currentUser?.organizationId) {
      return NextResponse.json(
        { error: 'No organization found' },
        { status: 400 }
      );
    }

    // Find the user by email
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true, organizationId: true }
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if user is a member of the same organization via OrganizationMember table
    const isMember = await prisma.organizationMember.findFirst({
      where: {
        userId: user.id,
        organizationId: currentUser.organizationId,
        isActive: true
      }
    });

    if (!isMember) {
      return NextResponse.json(
        { error: 'User is not a member of your organization' },
        { status: 403 }
      );
    }

    // Check if user is already a collaborator
    const existingCollaborator = await prisma.threadCollaborator.findUnique({
      where: {
        threadId_userId: {
          threadId: params.id,
          userId: user.id,
        }
      }
    });

    if (existingCollaborator) {
      return NextResponse.json(
        { error: 'User is already a collaborator' },
        { status: 409 }
      );
    }

    // Create collaboration record with pending status (requires acceptance)
    const collaborator = await prisma.threadCollaborator.create({
      data: {
        threadId: params.id,
        userId: user.id,
        role: role as 'VIEWER' | 'EDITOR',
        invitedBy: session.user.id,
        invitedAt: new Date(),
        // acceptedAt will be set when user accepts invitation
      }
    });

    // Create notification for the invited user
    await prisma.notification.create({
      data: {
        userId: user.id,
        organizationId: user.organizationId || '',
        type: 'NEW_TEAM_MEMBER', // Using existing enum value
        priority: 'MEDIUM',
        title: 'Thread Collaboration Invitation',
        message: `You've been invited to collaborate on "${thread.title}"`,
        data: {
          notificationType: 'COLLABORATION_INVITE', // Store actual type in data
          threadId: params.id,
          threadTitle: thread.title,
          collaboratorId: collaborator.id,
          role: role,
          invitedBy: session.user.name || session.user.email,
          invitedByEmail: session.user.email,
          actions: {
            accept: `/api/aioptimise/threads/${params.id}/collaborators/${collaborator.id}/accept`,
            reject: `/api/aioptimise/threads/${params.id}/collaborators/${collaborator.id}/reject`
          }
        },
        status: 'PENDING',
        channels: {
          inApp: { enabled: true },
          email: { enabled: true }
        }
      }
    });

    // Send invitation email
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://aicostguardian.com';
    const threadUrl = `${appUrl}/aioptimise?thread=${params.id}`;

    try {
      await resendEmailService.sendNotificationEmail(
        user.email,
        `You've been invited to collaborate on "${thread.title}"`,
        'Thread Collaboration Invitation',
        `
          <p><strong>${session.user.name || session.user.email}</strong> has invited you to collaborate on a thread.</p>
          <p><strong>Thread:</strong> ${thread.title}</p>
          <p><strong>Your role:</strong> ${role}</p>
          <p>Click the button below to view the thread and start collaborating.</p>
        `,
        threadUrl,
        'View Thread'
      );
      console.log(`✅ Invitation email sent to ${user.email}`);
    } catch (emailError) {
      // Log but don't fail the request if email fails
      console.error('Failed to send invitation email:', emailError);
    }

    // Create system message for invitation
    const systemMessage = await prisma.aIMessage.create({
      data: {
        threadId: params.id,
        role: 'SYSTEM',
        content: `${session.user.name || session.user.email} invited ${user.name || user.email} to the thread`,
        userId: session.user.id
      }
    });

    // Trigger Pusher event for the new system message
    const pusher = getPusherServer();
    if (pusher) {
      const channelName = `private-thread-${params.id}`;
      await pusher.trigger(channelName, 'message:sent', {
        id: systemMessage.id,
        threadId: params.id,
        role: 'system',
        content: systemMessage.content,
        timestamp: systemMessage.createdAt.toISOString(),
        senderId: 'system',
        senderName: 'System',
        isHumanMessage: false
      });
    }

    return NextResponse.json({
      success: true,
      message: `Invitation sent to ${user.name || user.email}`,
      collaboratorId: collaborator.id
    });
  } catch (error) {
    console.error('Failed to add collaborator:', error);
    return NextResponse.json(
      { error: 'Failed to add collaborator' },
      { status: 500 }
    );
  }
}

// PUT endpoint to update collaborator role
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { collaboratorId, role } = await req.json();

    if (!collaboratorId || !role) {
      return NextResponse.json(
        { error: 'Collaborator ID and role are required' },
        { status: 400 }
      );
    }

    // Check if user has permission to manage collaborators (owner or admin)
    const thread = await prisma.aIThread.findUnique({
      where: {
        id: params.id,
        OR: [
          { userId: session.user.id },
          {
            collaborators: {
              some: {
                userId: session.user.id,
                role: 'ADMIN',
                acceptedAt: { not: null }
              }
            }
          }
        ]
      }
    });

    if (!thread) {
      return NextResponse.json(
        { error: 'Thread not found or insufficient permissions' },
        { status: 403 }
      );
    }

    // Find the collaborator
    const collaborator = await prisma.threadCollaborator.findUnique({
      where: {
        id: collaboratorId,
        threadId: params.id,
      },
      include: {
        user: {
          select: { name: true, email: true }
        }
      }
    });

    if (!collaborator) {
      return NextResponse.json(
        { error: 'Collaborator not found' },
        { status: 404 }
      );
    }

    const oldRole = collaborator.role;

    // Update the collaborator's role
    await prisma.threadCollaborator.update({
      where: { id: collaboratorId },
      data: { role: role as 'VIEWER' | 'EDITOR' | 'ADMIN' }
    });

    // Send real-time role change notification
    const roleChangedEvent = createEvent.roleChanged(
      params.id,
      collaborator.userId,
      oldRole,
      role,
      session.user.id
    );
    await eventBroadcaster.sendToUser(collaborator.userId, roleChangedEvent);

    // TODO: Add activity logging when AIThreadActivity model is available

    return NextResponse.json({
      success: true,
      message: `Role updated to ${role.toLowerCase()}`
    });
  } catch (error) {
    console.error('Failed to update collaborator role:', error);
    return NextResponse.json(
      { error: 'Failed to update collaborator role' },
      { status: 500 }
    );
  }
}

// DELETE endpoint to remove collaborator
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const collaboratorId = url.searchParams.get('collaboratorId');

    if (!collaboratorId) {
      return NextResponse.json(
        { error: 'Collaborator ID is required' },
        { status: 400 }
      );
    }

    // Check if user has permission to remove collaborators (owner or admin)
    const thread = await prisma.aIThread.findUnique({
      where: {
        id: params.id,
        OR: [
          { userId: session.user.id },
          {
            collaborators: {
              some: {
                userId: session.user.id,
                role: 'ADMIN',
                acceptedAt: { not: null }
              }
            }
          }
        ]
      }
    });

    if (!thread) {
      return NextResponse.json(
        { error: 'Thread not found or insufficient permissions' },
        { status: 403 }
      );
    }

    // Find the collaborator
    const collaborator = await prisma.threadCollaborator.findUnique({
      where: {
        id: collaboratorId,
        threadId: params.id,
      },
      include: {
        user: {
          select: { name: true, email: true }
        }
      }
    });

    if (!collaborator) {
      return NextResponse.json(
        { error: 'Collaborator not found' },
        { status: 404 }
      );
    }

    // Remove the collaborator
    await prisma.threadCollaborator.delete({
      where: { id: collaboratorId }
    });

    // Send real-time access revocation notification to affected user
    const accessRevokedEvent = createEvent.accessRevoked(
      params.id,
      collaborator.userId,
      session.user.id,
      'Removed from thread by owner/admin'
    );
    await eventBroadcaster.sendToUser(collaborator.userId, accessRevokedEvent);

    // Create system message for removal
    const systemMessage = await prisma.aIMessage.create({
      data: {
        threadId: params.id,
        role: 'SYSTEM',
        content: `${session.user.name || session.user.email} removed ${collaborator.user.name || collaborator.user.email} from the thread`,
        userId: session.user.id
      }
    });

    // Trigger Pusher event for the new system message
    const pusher = getPusherServer();
    if (pusher) {
      const channelName = `private-thread-${params.id}`;
      await pusher.trigger(channelName, 'message:sent', {
        id: systemMessage.id,
        threadId: params.id,
        role: 'system',
        content: systemMessage.content,
        timestamp: systemMessage.createdAt.toISOString(),
        senderId: 'system',
        senderName: 'System',
        isHumanMessage: false
      });
    }

    // TODO: Add activity logging when AIThreadActivity model is available

    return NextResponse.json({
      success: true,
      message: `${collaborator.user.name || collaborator.user.email} removed from thread`
    });
  } catch (error) {
    console.error('Failed to remove collaborator:', error);
    return NextResponse.json(
      { error: 'Failed to remove collaborator' },
      { status: 500 }
    );
  }
}