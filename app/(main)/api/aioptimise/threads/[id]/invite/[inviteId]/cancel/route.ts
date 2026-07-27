import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

/**
 * DELETE /api/aioptimise/threads/[id]/invite/[inviteId]/cancel
 * Cancel a pending collaboration invitation
 *
 * Authorization: Only thread owner or admins can cancel invitations
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string; inviteId: string } }
) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Find the invitation
    const invitation = await prisma.threadCollaborator.findUnique({
      where: { id: params.inviteId },
      include: {
        thread: {
          select: {
            id: true,
            title: true,
            userId: true
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            organizationId: true
          }
        }
      }
    });

    if (!invitation) {
      // Idempotent: If invitation doesn't exist, it's already canceled
      return NextResponse.json({
        success: true,
        message: 'Invitation already canceled or does not exist',
        alreadyCanceled: true
      });
    }

    // Verify invitation belongs to this thread
    if (invitation.threadId !== params.id) {
      return NextResponse.json(
        { error: 'Invitation does not belong to this thread' },
        { status: 400 }
      );
    }

    // Check if invitation was already accepted
    if (invitation.acceptedAt) {
      return NextResponse.json(
        { error: 'Cannot cancel an accepted invitation. Remove the collaborator instead.' },
        { status: 409 }
      );
    }

    // Check if user has permission to cancel (owner or admin)
    const hasPermission =
      invitation.thread.userId === session.user.id || // Is owner
      await prisma.threadCollaborator.findFirst({
        where: {
          threadId: params.id,
          userId: session.user.id,
          role: 'ADMIN',
          acceptedAt: { not: null }
        }
      });

    if (!hasPermission) {
      return NextResponse.json(
        { error: 'Only thread owner or admins can cancel invitations' },
        { status: 403 }
      );
    }

    // Delete the invitation
    await prisma.threadCollaborator.delete({
      where: { id: params.inviteId }
    });

    // Mark all related notifications as canceled
    await prisma.notification.updateMany({
      where: {
        userId: invitation.userId,
        status: { in: ['PENDING', 'SENT', 'DELIVERED'] },
        // Find notifications that reference this collaboratorId
        OR: [
          { data: { path: ['collaboratorId'], equals: params.inviteId } },
          { data: { path: ['threadId'], equals: params.id } }
        ]
      },
      data: {
        status: 'CANCELLED',
        readAt: new Date()
      }
    });

    // Create a notification for the invitee about cancellation
    try {
      await prisma.notification.create({
        data: {
          userId: invitation.userId,
          organizationId: invitation.user.organizationId || '',
          type: 'NEW_TEAM_MEMBER',
          priority: 'LOW',
          title: 'Invitation Canceled',
          message: `The invitation to collaborate on "${invitation.thread.title}" has been canceled`,
          data: {
            notificationType: 'INVITATION_CANCELED',
            threadId: params.id,
            threadTitle: invitation.thread.title,
            canceledBy: session.user.name || session.user.email,
            canceledAt: new Date().toISOString()
          },
          status: 'PENDING',
          channels: {
            inApp: { enabled: true }
          }
        }
      });
    } catch (notifError) {
      // Don't fail the whole operation if notification creation fails
      console.error('Failed to create cancellation notification:', notifError);
    }

    return NextResponse.json({
      success: true,
      message: `Invitation to ${invitation.user.name || invitation.user.email} has been canceled`,
      invitedUser: {
        name: invitation.user.name,
        email: invitation.user.email
      }
    });
  } catch (error) {
    console.error('Failed to cancel invitation:', error);
    return NextResponse.json(
      { error: 'Failed to cancel invitation' },
      { status: 500 }
    );
  }
}
