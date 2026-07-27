
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import prisma from '@/lib/prisma';
import { getPusherServer, PUSHER_CHANNELS } from '@/lib/pusher-config';

// Force dynamic rendering
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: messageId } = params;

        const replies = await prisma.threadReply.findMany({
            where: { messageId },
            include: {
                user: {
                    select: { id: true, name: true, email: true, image: true }
                },
                reactions: {
                    include: {
                        user: { select: { id: true, name: true } }
                    }
                }
            },
            orderBy: { createdAt: 'asc' }
        });

        // Transform replies to match frontend expected structure if necessary
        // Assuming frontend expects standard message-like structure or specific reply structure

        return NextResponse.json(replies);

    } catch (error) {
        console.error('Failed to fetch replies:', error);
        return NextResponse.json({ error: 'Failed to fetch replies' }, { status: 500 });
    }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: messageId } = params;
        const body = await request.json();
        const { content, threadId } = body;

        if (!content || !threadId) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const reply = await prisma.threadReply.create({
            data: {
                threadId, // Although linked to message, keeping threadId for easy thread-level aggregation if needed
                messageId,
                userId: session.user.id,
                content,
                // Handle mentions regex or array passed from frontend if needed
            },
            include: {
                user: {
                    select: { id: true, name: true, email: true, image: true }
                }
            }
        });

        // Notify collaborators
        const pusher = getPusherServer();
        if (pusher) {
            const channelName = PUSHER_CHANNELS.thread(threadId);
            await pusher.trigger(channelName, 'new-reply', {
                messageId, // ID of the parent message
                reply
            });
        }

        return NextResponse.json(reply, { status: 201 });

    } catch (error) {
        console.error('Failed to create reply:', error);
        return NextResponse.json({ error: 'Failed to create reply' }, { status: 500 });
    }
}
