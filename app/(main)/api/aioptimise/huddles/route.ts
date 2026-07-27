
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import prisma from '@/lib/prisma';
import { getPusherServer, PUSHER_CHANNELS } from '@/lib/pusher-config';

// Force dynamic rendering
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { title, description, threadId, participants } = body;

        // Create Huddle
        const huddle = await prisma.huddle.create({
            data: {
                title,
                description,
                createdBy: session.user.id,
                threadId: threadId || undefined,
                isActive: true,
                isLive: true,
                startedAt: new Date(),
                participants: {
                    create: {
                        userId: session.user.id,
                        role: 'host',
                        joinedAt: new Date()
                    }
                }
            },
            include: {
                participants: {
                    include: {
                        user: {
                            select: { id: true, name: true, email: true, image: true }
                        }
                    }
                }
            }
        });

        // Notify thread collaborators if associated with a thread
        const pusher = getPusherServer();
        if (pusher && threadId) {
            const channelName = PUSHER_CHANNELS.thread(threadId);
            await pusher.trigger(channelName, 'huddle-started', huddle);
        }

        return NextResponse.json(huddle, { status: 201 });
    } catch (error) {
        console.error('Failed to create huddle:', error);
        return NextResponse.json({ error: 'Failed to create huddle' }, { status: 500 });
    }
}

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const searchParams = request.nextUrl.searchParams;
        const threadId = searchParams.get('threadId');

        const whereClause: any = { isActive: true };

        if (threadId) {
            whereClause.threadId = threadId;
        } else {
            // If no thread specified, maybe fetch all huddles user is part of or generic ones?
            // For now, let's limit to huddles where user is participant OR creator
            whereClause.OR = [
                { createdBy: session.user.id },
                { participants: { some: { userId: session.user.id } } }
            ];
        }

        const huddles = await prisma.huddle.findMany({
            where: whereClause,
            include: {
                participants: {
                    include: {
                        user: {
                            select: { id: true, name: true, email: true, image: true }
                        }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        // Transform for frontend
        const normalizedHuddles = huddles.map(h => ({
            ...h,
            participants: h.participants.map(p => ({
                id: p.user.id,
                name: p.user.name || '',
                email: p.user.email || '',
                avatar: p.user.image || undefined,
                joinedAt: p.joinedAt.toISOString(),
                role: p.role,
                isMuted: p.isMuted,
                isVideoOn: p.isVideoOn,
                isOnline: true // Assuming active participants are online for now
            }))
        }));

        return NextResponse.json(normalizedHuddles);

    } catch (error) {
        console.error('Failed to fetch huddles:', error);
        return NextResponse.json({ error: 'Failed to fetch huddles' }, { status: 500 });
    }
}
