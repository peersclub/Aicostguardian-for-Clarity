import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { threadManager } from '@/src/services/thread-manager';
import { prisma } from '@/lib/prisma';
import { eventBroadcaster } from '@/lib/websocket/event-broadcaster';
import { createEvent } from '@/lib/websocket/collaboration-events';
import { getPusherServer } from '@/lib/pusher-config';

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

    const thread = await prisma.aIThread.findUnique({
      where: {
        id: params.id,
        OR: [
          { userId: session.user.id },
          {
            collaborators: {
              some: {
                userId: session.user.id
                // Allow pending collaborators to view thread to accept invite
              }
            }
          }
        ]
      },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' }
        },
        collaborators: {
          // Include all collaborators (accepted and pending) so we can show invites
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true
              }
            }
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        }
      }
    });

    if (!thread) {
      return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
    }

    return NextResponse.json(thread);
  } catch (error) {
    console.error('Failed to get thread:', error);
    return NextResponse.json(
      { error: 'Failed to get thread' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();

    const thread = await prisma.aIThread.update({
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
      data: {
        ...(body.title && { title: body.title }),
        ...(body.description && { description: body.description }),
        ...(body.topic && { topic: body.topic }),
        ...(body.canvas && { canvas: body.canvas }),
        ...(body.mode && { mode: body.mode }),
        ...(typeof body.isForwardingAllowed === 'boolean' && { isForwardingAllowed: body.isForwardingAllowed }),
        ...(body.settings && { metadata: body.settings }),
        updatedAt: new Date()
      }
    });

    // Log activity
    await threadManager.logActivity(
      params.id,
      'edited',
      session.user.id,
      { fields: Object.keys(body) }
    );

    // Create system message for title change
    if (body.title && body.title !== thread.title) {
      const systemMessage = await prisma.aIMessage.create({
        data: {
          threadId: params.id,
          role: 'SYSTEM',
          content: `${session.user.name || session.user.email} renamed the thread to "${body.title}"`,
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
    }

    // Create system message for topic change
    if (body.topic && body.topic !== thread.topic) {
      const systemMessage = await prisma.aIMessage.create({
        data: {
          threadId: params.id,
          role: 'SYSTEM',
          content: `${session.user.name || session.user.email} set the channel topic: "${body.topic}"`,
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
    }

    return NextResponse.json(thread);
  } catch (error) {
    console.error('Failed to update thread:', error);
    return NextResponse.json(
      { error: 'Failed to update thread' },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  return PATCH(req, { params });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get thread and collaborators before deletion (for notifications)
    const thread = await prisma.aIThread.findUnique({
      where: { id: params.id },
      select: {
        title: true,
        collaborators: {
          where: { acceptedAt: { not: null } },
          select: { userId: true }
        }
      }
    });

    if (thread) {
      // Create system message for deletion
      const systemMessage = await prisma.aIMessage.create({
        data: {
          threadId: params.id,
          role: 'SYSTEM',
          content: `${session.user.name || session.user.email} deleted the thread`,
          userId: session.user.id
        }
      });

      // Send real-time deletion notification to all collaborators
      const deletionEvent = createEvent.threadDeleted(
        params.id,
        thread.title,
        session.user.id
      );

      // Broadcast system message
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

      // Broadcast to all collaborators
      const collaboratorIds = thread.collaborators.map(c => c.userId);
      await eventBroadcaster.sendToUsers(collaboratorIds, deletionEvent);
    }

    await threadManager.deleteThread(params.id, session.user.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete thread:', error);
    return NextResponse.json(
      { error: 'Failed to delete thread' },
      { status: 500 }
    );
  }
}