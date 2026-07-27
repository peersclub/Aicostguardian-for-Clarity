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
        }
      }
    });

    if (!collaborator) {
      return NextResponse.json(
        { error: 'Collaboration invitation not found' },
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

    // Check if already accepted (can't reject accepted invitations)
    if (collaborator.acceptedAt) {
      return NextResponse.json(
        { error: 'Cannot reject an already accepted invitation. Please leave the thread instead.' },
        { status: 409 }
      );
    }

    // Check if already deleted (invitation doesn't exist) - idempotent behavior
    // If we reach here and collaborator exists but acceptedAt is null, proceed with deletion

    // Delete the collaboration invitation
    await prisma.threadCollaborator.delete({
      where: { id: params.collaboratorId }
    }).catch(error => {
      // If record was already deleted by another request, treat as success
      if (error.code === 'P2025') { // Prisma "Record not found" error
        return null; // Already deleted, that's fine
      }
      throw error; // Re-throw other errors
    });

    // Update the notification status (mark collaboration invites as read)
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
      message: 'Collaboration invitation rejected'
    });
  } catch (error) {
    console.error('Failed to reject collaboration:', error);
    return NextResponse.json(
      { error: 'Failed to reject collaboration' },
      { status: 500 }
    );
  }
}
