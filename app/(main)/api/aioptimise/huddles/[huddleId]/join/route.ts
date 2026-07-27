
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import prisma from '@/lib/prisma';
import { getPusherServer, PUSHER_CHANNELS } from '@/lib/pusher-config';

// Force dynamic rendering
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: NextRequest, { params }: { params: { huddleId: string } }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { huddleId } = params;

        // Check if huddle exists and is active
        const huddle = await prisma.huddle.findUnique({
            where: { id: huddleId }
        });

        if (!huddle) {
            return NextResponse.json({ error: 'Huddle not found' }, { status: 404 });
        }

        if (!huddle.isActive) {
            return NextResponse.json({ error: 'Huddle is no longer active' }, { status: 400 });
        }

        // Check if user is already a participant
        const existingParticipant = await prisma.huddleParticipant.findUnique({
            where: {
                huddleId_userId: {
                    huddleId,
                    userId: session.user.id
                }
            }
        });

        if (existingParticipant) {
            return NextResponse.json({ message: 'Already joined', participant: existingParticipant });
        }

        // Add user to participants
        const participant = await prisma.huddleParticipant.create({
            data: {
                huddleId,
                userId: session.user.id,
                role: 'participant',
                joinedAt: new Date()
            },
            include: {
                user: {
                    select: { id: true, name: true, email: true, image: true }
                }
            }
        });

        // Notify huddle channel (if implemented per huddle) or thread channel
        const pusher = getPusherServer();
        if (pusher && huddle.threadId) {
            const channelName = PUSHER_CHANNELS.thread(huddle.threadId);
            await pusher.trigger(channelName, 'huddle-participant-joined', {
                huddleId,
                participant: {
                    id: participant.user.id,
                    name: participant.user.name,
                    email: participant.user.email,
                    avatar: participant.user.image,
                    joinedAt: participant.joinedAt,
                    role: participant.role
                }
            });
        }

        return NextResponse.json(participant, { status: 200 });

    } catch (error) {
        console.error('Failed to join huddle:', error);
        return NextResponse.json({ error: 'Failed to join huddle' }, { status: 500 });
    }
}
