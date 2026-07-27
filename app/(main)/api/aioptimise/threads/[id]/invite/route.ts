import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';
import { notificationService } from '@/lib/services/notification-service';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { memberId, role = 'VIEWER' } = await req.json();

    if (!memberId) {
      return NextResponse.json(
        { error: 'Member ID is required' },
        { status: 400 }
      );
    }

    // Validate role
    if (!['VIEWER', 'EDITOR'].includes(role)) {
      return NextResponse.json(
        { error: 'Invalid role. Must be VIEWER or EDITOR' },
        { status: 400 }
      );
    }

    // Check if thread exists and user has permission to invite
    const thread = await prisma.aIThread.findUnique({
      where: {
        id: params.id,
        OR: [
          { userId: session.user.id },
          {
            collaborators: {
              some: {
                userId: session.user.id,
                role: { in: ['EDITOR', 'ADMIN'] }
              }
            }
          }
        ]
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            organizationId: true,
          }
        }
      }
    });

    if (!thread) {
      return NextResponse.json(
        { error: 'Thread not found or insufficient permissions' },
        { status: 404 }
      );
    }

    // Check if member exists and is in the same organization
    // Verify membership via the OrganizationMember table to support multi-org contexts
    const member = await prisma.user.findUnique({
      where: { id: memberId },
      select: {
        id: true,
        name: true,
        email: true,
        organizationId: true,
      }
    });

    if (!member) {
      return NextResponse.json(
        { error: 'Member not found' },
        { status: 404 }
      );
    }

    // Check if the invited member has an active membership in the thread owner's organization
    // We use thread.user.organizationId as the context scope
    const isSameOrg = await prisma.organizationMember.findFirst({
      where: {
        userId: memberId,
        organizationId: thread.user.organizationId!,
        isActive: true
      }
    });

    if (!isSameOrg && member.organizationId !== thread.user.organizationId) {
      return NextResponse.json(
        { error: 'Member not found or not in the same organization' },
        { status: 404 }
      );
    }

    // Check if member is already a collaborator
    const existingCollaborator = await prisma.threadCollaborator.findUnique({
      where: {
        threadId_userId: {
          threadId: params.id,
          userId: memberId,
        }
      }
    });

    if (existingCollaborator) {
      return NextResponse.json(
        { error: 'Member is already a collaborator on this thread' },
        { status: 409 }
      );
    }

    // Create the collaboration invitation
    const collaborator = await prisma.threadCollaborator.create({
      data: {
        threadId: params.id,
        userId: memberId,
        role: role as 'VIEWER' | 'EDITOR',
        invitedBy: session.user.id,
        invitedAt: new Date(),
        // acceptedAt is null for pending invitations
      }
    });

    // TODO: Add activity logging when AIThreadActivity model is available

    // Create notification for the invited user
    await prisma.notification.create({
      data: {
        userId: memberId,
        organizationId: member.organizationId || '',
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

    // Send Real-time and Email Notification via NotificationService
    await notificationService.sendThreadShareNotification(
      session.user.id,
      memberId,
      params.id,
      thread.title
    );

    return NextResponse.json({
      success: true,
      message: `Invitation sent to ${member.name || member.email}`,
      collaboration: {
        threadId: params.id,
        userId: memberId,
        role: role,
        acceptedAt: null,
        invitedAt: new Date(),
      }
    });

  } catch (error) {
    console.error('Failed to invite member to thread:', error);
    return NextResponse.json(
      { error: 'Failed to send invitation' },
      { status: 500 }
    );
  }
}

// GET endpoint to fetch pending invitations for a thread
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
              some: { userId: session.user.id }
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

    // Get pending invitations
    const pendingInvitations = await prisma.threadCollaborator.findMany({
      where: {
        threadId: params.id,
        acceptedAt: null,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          }
        },
        inviter: {
          select: {
            id: true,
            name: true,
            email: true,
          }
        }
      },
      orderBy: {
        invitedAt: 'desc',
      }
    });

    return NextResponse.json({
      invitations: pendingInvitations.map(invitation => ({
        id: invitation.id,
        user: invitation.user,
        role: invitation.role,
        invitedBy: invitation.inviter,
        invitedAt: invitation.invitedAt,
        status: invitation.acceptedAt ? 'ACCEPTED' : 'PENDING',
      }))
    });

  } catch (error) {
    console.error('Failed to get thread invitations:', error);
    return NextResponse.json(
      { error: 'Failed to get invitations' },
      { status: 500 }
    );
  }
}