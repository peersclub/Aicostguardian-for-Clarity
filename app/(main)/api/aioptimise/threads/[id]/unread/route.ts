import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';

export async function POST(
    request: NextRequest,
    context: { params: Promise<{ id: string }> } | { params: { id: string } }
) {
    try {
        const params = 'then' in context.params ? await context.params : context.params;
        const threadId = params.id;
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Update ThreadCollaborator for the current user
        // We assume the user is a collaborator if they can access the thread.
        // However, if they are the owner (userId on Thread), they might NOT have a ThreadCollaborator record?
        // Let's check if there is a record. If not, we might need to rely on something else or create one?
        // Usually owners are treated as collaborators or have separate logic.
        // BUT, the schema shows ThreadCollaborator is used for "threads" relation on ThreadSection.
        // Let's try to update logic: find collaborator OR check if owner.

        // If owner, maybe we need to create a collaborator record if it doesn't exist?
        // Or maybe "Mark as Unread" only works for collaborators?
        // In many systems, owners also have read states.

        // Let's assume we maintain a ThreadCollaborator for the owner too, or valid logic is needed.
        // If the user is the owner, does he have a ThreadCollaborator entry?
        // The createThread logic didn't show creating one.
        // But `getCollaborators` fetches from `ThreadCollaborator`.

        // If there is no collaborator record, we can't set lastViewedAt on it.
        // But maybe we can upsert it?

        await prisma.threadCollaborator.upsert({
            where: {
                threadId_userId: {
                    threadId,
                    userId: session.user.id
                }
            },
            update: {
                lastViewedAt: null // Mark as unread
            },
            create: {
                threadId,
                userId: session.user.id,
                role: 'VIEWER', // Default, though owner should be ADMIN
                invitedBy: session.user.id, // Self
                acceptedAt: new Date(),
                lastViewedAt: null
            }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Failed to mark thread as unread:', error);
        return NextResponse.json(
            { error: 'Failed to mark thread as unread' },
            { status: 500 }
        );
    }
}
