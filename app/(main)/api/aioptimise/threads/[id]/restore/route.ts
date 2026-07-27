import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';
import { threadStatusEvents } from '@/lib/websocket/thread-status-events';
import { eventBroadcaster } from '@/lib/websocket/event-broadcaster';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

/**
 * POST /api/aioptimise/threads/[id]/restore
 * Restore an archived thread back to active status
 */
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if thread exists and user has permission
    const thread = await prisma.aIThread.findUnique({
      where: { id: params.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            organizationId: true
          }
        },
        collaborators: {
          where: { acceptedAt: { not: null } },
          select: {
            userId: true,
            role: true
          }
        }
      }
    });

    if (!thread) {
      return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
    }

    // Check if thread is actually archived
    if (!thread.isArchived) {
      return NextResponse.json({
        error: 'Thread is not archived',
        message: 'This thread is already active'
      }, { status: 400 });
    }

    // Check permissions: Only owner or admin collaborators can restore
    const isOwner = thread.userId === session.user.id;
    const isAdminCollaborator = thread.collaborators.some(
      c => c.userId === session.user.id && c.role === 'ADMIN'
    );

    // Check organization admin permission if available
    let isOrgAdmin = false;
    if (session.user.organizationId && thread.user.organizationId === session.user.organizationId) {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { role: true }
      });
      isOrgAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
    }

    if (!isOwner && !isAdminCollaborator && !isOrgAdmin) {
      return NextResponse.json({
        error: 'Insufficient permissions',
        message: 'Only the thread owner or admin can restore archived threads'
      }, { status: 403 });
    }

    // Restore the thread
    const restoredThread = await prisma.aIThread.update({
      where: { id: params.id },
      data: {
        isArchived: false,
        metadata: {
          ...(thread.metadata as any || {}),
          lastRestoredAt: new Date().toISOString(),
          restoredBy: {
            id: session.user.id,
            name: session.user.name,
            email: session.user.email
          }
        }
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        },
        collaborators: {
          where: { acceptedAt: { not: null } },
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
        _count: {
          select: {
            messages: true
          }
        }
      }
    });

    // Log the restoration
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'THREAD_RESTORED',
        severity: 'LOW',
        targetType: 'Thread',
        targetId: params.id,
        metadata: {
          threadTitle: thread.title,
          restoredFrom: 'archived',
          collaboratorCount: thread.collaborators.length,
          messageCount: restoredThread._count.messages
        }
      }
    });

    // Send real-time notifications to all collaborators
    const restoreEvent = {
      type: 'thread:restored' as const,
      threadId: params.id,
      threadTitle: thread.title,
      actorId: session.user.id,
      actorName: session.user.name,
      actorEmail: session.user.email,
      timestamp: new Date(),
      metadata: {
        messageCount: restoredThread._count.messages,
        collaboratorCount: thread.collaborators.length
      }
    };

    // Broadcast to all collaborators
    const collaboratorIds = thread.collaborators.map(c => c.userId);
    if (thread.userId !== session.user.id) {
      collaboratorIds.push(thread.userId);
    }

    await eventBroadcaster.sendToUsers(collaboratorIds, restoreEvent as any);

    // Send email notifications to collaborators (if email service is configured)
    if (process.env.SENDGRID_API_KEY || process.env.RESEND_API_KEY) {
      // Queue email notifications
      const emailPromises = restoredThread.collaborators.map(async (collab) => {
        if (collab.userId !== session.user.id && collab.user.email) {
          // Send email notification
          try {
            await fetch('/api/notifications/email', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                to: collab.user.email,
                subject: `Thread Restored: ${thread.title}`,
                template: 'thread-restored',
                data: {
                  threadTitle: thread.title,
                  restoredBy: session.user.name || session.user.email,
                  threadUrl: `${process.env.NEXTAUTH_URL}/aioptimise/thread/${params.id}`
                }
              })
            });
          } catch (error) {
            console.error('Failed to send email notification:', error);
          }
        }
      });

      // Don't await email sending to avoid blocking the response
      Promise.all(emailPromises).catch(console.error);
    }

    return NextResponse.json({
      success: true,
      thread: restoredThread,
      message: 'Thread restored successfully',
      stats: {
        messageCount: restoredThread._count.messages,
        collaboratorCount: restoredThread.collaborators.length,
        notifiedUsers: collaboratorIds.length
      }
    });
  } catch (error) {
    console.error('Failed to restore thread:', error);
    return NextResponse.json(
      { error: 'Failed to restore thread' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/aioptimise/threads/[id]/restore
 * Check if a thread can be restored and get restore permissions
 */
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
      where: { id: params.id },
      select: {
        id: true,
        title: true,
        isArchived: true,
        userId: true,
        metadata: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            organizationId: true
          }
        },
        collaborators: {
          where: {
            userId: session.user.id,
            acceptedAt: { not: null }
          },
          select: {
            role: true
          }
        }
      }
    });

    if (!thread) {
      return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
    }

    // Determine if user can restore
    const isOwner = thread.userId === session.user.id;
    const userCollaborator = thread.collaborators[0];
    const isAdminCollaborator = userCollaborator?.role === 'ADMIN';

    // Check organization admin
    let isOrgAdmin = false;
    if (session.user.organizationId && thread.user.organizationId === session.user.organizationId) {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { role: true }
      });
      isOrgAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
    }

    const canRestore = isOwner || isAdminCollaborator || isOrgAdmin;

    const metadata = thread.metadata as any;
    const lastRestoredAt = metadata?.lastRestoredAt;
    const restoredBy = metadata?.restoredBy;

    return NextResponse.json({
      canRestore,
      isArchived: thread.isArchived,
      permissions: {
        isOwner,
        isAdminCollaborator,
        isOrgAdmin,
        role: userCollaborator?.role || 'VIEWER'
      },
      threadInfo: {
        id: thread.id,
        title: thread.title,
        owner: thread.user
      },
      restoreHistory: lastRestoredAt ? {
        lastRestoredAt,
        restoredBy
      } : null
    });
  } catch (error) {
    console.error('Failed to check restore permissions:', error);
    return NextResponse.json(
      { error: 'Failed to check restore permissions' },
      { status: 500 }
    );
  }
}