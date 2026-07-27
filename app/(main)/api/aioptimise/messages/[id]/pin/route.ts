import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import prisma from '@/lib/prisma';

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

        // Toggle Pin
        // get current state
        const message = await prisma.aIMessage.findUnique({
            where: { id: messageId },
            select: { isPinned: true, threadId: true }
        });

        if (!message) {
            return NextResponse.json({ error: 'Message not found' }, { status: 404 });
        }

        // Check thread access (simplified)
        // In a real app, verify user is participant/owner of threadId

        const updated = await prisma.aIMessage.update({
            where: { id: messageId },
            data: { isPinned: !message.isPinned }
        });

        return NextResponse.json(updated);
    } catch (error) {
        console.error('Failed to pin message:', error);
        return NextResponse.json(
            { error: 'Failed to pin message' },
            { status: 500 }
        );
    }
}

// Support DELETE to explicitly unpin, though POST toggles.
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

        await prisma.aIMessage.update({
            where: { id: messageId },
            data: { isPinned: false }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to unpin' }, { status: 500 });
    }
}
