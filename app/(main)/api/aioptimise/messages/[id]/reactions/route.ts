import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import prisma from '@/lib/prisma';
import { getPusherServer, PUSHER_CHANNELS } from '@/lib/pusher-config';

export async function POST(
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

        const { emoji } = await request.json();

        if (!emoji) {
            return NextResponse.json({ error: 'Emoji is required' }, { status: 400 });
        }

        // Check if message exists and user has access
        const message = await prisma.aIMessage.findUnique({
            where: { id: messageId },
            include: { thread: true }
        });

        if (!message) {
            return NextResponse.json({ error: 'Message not found' }, { status: 404 });
        }

        // Check thread access (simplified for now, ideally verify collaborator/owner)
        const thread = await prisma.aIThread.findFirst({
            where: {
                id: message.threadId,
                OR: [
                    { userId: session.user.id },
                    { collaborators: { some: { userId: session.user.id } } }
                ]
            }
        });

        if (!thread) {
            return NextResponse.json({ error: 'Thread access denied' }, { status: 403 });
        }

        // Check if reaction already exists
        const existingReaction = await prisma.aIMessageReaction.findUnique({
            where: {
                messageId_userId_emoji: {
                    messageId,
                    userId: session.user.id,
                    emoji
                }
            }
        });

        let result;
        if (existingReaction) {
            // Remove reaction (toggle off)
            await prisma.aIMessageReaction.delete({
                where: { id: existingReaction.id }
            });
            result = { action: 'removed' };
        } else {
            // Add reaction (toggle on)
            result = await prisma.aIMessageReaction.create({
                data: {
                    messageId,
                    userId: session.user.id,
                    emoji
                }
            });
            result = { ...result, action: 'added' };
        }

        // Trigger Pusher event for real-time update
        const pusher = getPusherServer();
        if (pusher) {
            const channelName = PUSHER_CHANNELS.thread(message.threadId);
            // Note: PUSHER_EVENTS has no MESSAGE_UPDATED member; use the literal event name
            await pusher.trigger(channelName, 'message:updated', {
                messageId,
                type: 'reaction_update',
                userId: session.user.id,
                emoji,
                action: existingReaction ? 'removed' : 'added'
            });
        }

        return NextResponse.json(result);

    } catch (error) {
        console.error('Failed to toggle reaction:', error);
        return NextResponse.json(
            { error: 'Failed to toggle reaction' },
            { status: 500 }
        );
    }
}
