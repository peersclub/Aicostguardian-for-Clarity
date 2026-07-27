import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string; collaboratorId: string } }
) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Find the collaboration invitation
    const collaborator = await prisma.threadCollaborator.findUnique({
      where: { id: params.collaboratorId },
      include: {
        thread: {
          select: { id: true, title: true }
        },
        user: {
          select: { id: true, email: true }
        }
      }
    });

    if (!collaborator) {
      // Invitation doesn't exist - either canceled, rejected, or never existed
      return NextResponse.json(
        {
          error: 'This invitation is no longer valid',
          message: 'The invitation may have been canceled by the thread owner, or it has already been rejected.',
          invalidInvitation: true
        },
        { status: 404 }
      );
    }

    // Verify this invitation is for the current user
    if (collaborator.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'This invitation is not for you' },
        { status: 403 }
      );
    }

    // Check if already accepted - return success instead of error (idempotent)
    if (collaborator.acceptedAt) {
      return NextResponse.json({
        success: true,
        message: `You are already a collaborator on "${collaborator.thread.title}"`,
        threadId: params.id,
        role: collaborator.role,
        alreadyAccepted: true
      });
    }

    // Accept the invitation
    await prisma.threadCollaborator.update({
      where: { id: params.collaboratorId },
      data: {
        acceptedAt: new Date()
      }
    });

    // Update the notification status (find by collaboratorId in data)
    await prisma.notification.updateMany({
      where: {
        userId: session.user.id,
        status: 'PENDING'
      },
      data: {
        status: 'READ',
        readAt: new Date()
      }
    });

    return NextResponse.json({
      success: true,
      message: `You are now a collaborator on "${collaborator.thread.title}"`,
      threadId: params.id,
      role: collaborator.role
    });
  } catch (error) {
    console.error('Failed to accept collaboration:', error);
    return NextResponse.json(
      { error: 'Failed to accept collaboration' },
      { status: 500 }
    );
  }
}
