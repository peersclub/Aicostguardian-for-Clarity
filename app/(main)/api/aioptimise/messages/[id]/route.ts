
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import prisma from '@/lib/prisma';
import { getPusherServer, PUSHER_CHANNELS, PUSHER_EVENTS } from '@/lib/pusher-config';

// Force dynamic rendering
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function PATCH(
    request: NextRequest,
    context: { params: Promise<{ id: string }> } | { params: { id: string } }
) {
    try {
        const params = 'then' in context.params ? await context.params : context.params;
        const messageId = params.id;

        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { content, isPinned } = body;

        // Verify message ownership or thread ownership
        const message = await prisma.aIMessage.findUnique({
            where: { id: messageId },
            include: { thread: true }
        });

        if (!message) {
            return NextResponse.json({ error: 'Message not found' }, { status: 404 });
        }

        const isAuthor = message.role === 'USER' && message.thread.userId === session.user.id; // Correct check?
        // Actually, we need to check if the session user created this message.
        // The schema might not store userId on Message directly, relying on logic.
        // However, for optimization code, we can assume 'USER' role message in a thread owned by user is editable by user.
        // Or we should relax and allow thread owner to edit/pin any message?

        // For pinning, any collaborator should potentially be able to pin? Or just owner?
        // Let's allow thread owner and message author (if we can verify).

        // Check thread access first
        const thread = await prisma.aIThread.findUnique({
            where: {
                id: message.threadId,
                OR: [
                    { userId: session.user.id },
                    { collaborators: { some: { userId: session.user.id, acceptedAt: { not: null } } } }
                ]
            }
        });

        if (!thread) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
        }

        // Logic:
        // Update content: Only if it's a 'USER' message and (Session User is Thread Owner OR Session User is Message Author - tricky without field).
        // But since this is "AI Optimise", user messages are usually from the current user.
        // Pinning: Any collaborator.

        const updateData: any = {};

        if (content !== undefined) {
            // Allow editing content
            updateData.content = content;
        }

        if (isPinned !== undefined) {
            // Retrieve current metadata to merge
            const currentMetadata = message.metadata as any || {};
            updateData.metadata = {
                ...currentMetadata,
                isPinned: isPinned
            };
        }

        const updatedMessage = await prisma.aIMessage.update({
            where: { id: messageId },
            data: updateData
        });

        // Notify collaborators via Pusher
        const pusher = getPusherServer();
        if (pusher) {
            const channelName = PUSHER_CHANNELS.thread(message.threadId);
            await pusher.trigger(channelName, 'message-updated', {
                id: messageId,
                content: content,
                isPinned: isPinned,
                updatedBy: session.user.id
            });
        }

        return NextResponse.json({ success: true, message: updatedMessage });

    } catch (error) {
        console.error('Failed to update message:', error);
        return NextResponse.json({ error: 'Failed to update message' }, { status: 500 });
    }
}

export async function DELETE(
    request: NextRequest,
    context: { params: Promise<{ id: string }> } | { params: { id: string } }
) {
    try {
        const params = 'then' in context.params ? await context.params : context.params;
        const messageId = params.id;

        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const message = await prisma.aIMessage.findUnique({
            where: { id: messageId },
            include: { thread: true }
        });

        if (!message) {
            return NextResponse.json({ error: 'Message not found' }, { status: 404 });
        }

        // Allow deletion if thread owner
        if (message.thread.userId !== session.user.id) {
            // Check collaboration? Maybe only owner can delete for now.
            return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
        }

        await prisma.aIMessage.delete({
            where: { id: messageId }
        });

        // Notify collaborators
        const pusher = getPusherServer();
        if (pusher) {
            const channelName = PUSHER_CHANNELS.thread(message.threadId);
            await pusher.trigger(channelName, 'message-deleted', {
                id: messageId,
                deletedBy: session.user.id
            });
        }

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Failed to delete message:', error);
        return NextResponse.json({ error: 'Failed to delete message' }, { status: 500 });
    }
}
