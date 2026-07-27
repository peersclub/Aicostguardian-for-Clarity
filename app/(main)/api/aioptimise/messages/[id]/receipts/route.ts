import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import prisma from '@/lib/prisma';
import { getPusherServer, PUSHER_CHANNELS, PUSHER_EVENTS } from '@/lib/pusher-config';

// Force dynamic rendering
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(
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

    // Get message to verify thread access
    const message = await prisma.aIMessage.findUnique({
      where: { id: messageId },
      select: {
        threadId: true,
        createdAt: true,
        thread: {
          select: {
            userId: true,
            collaborators: {
              where: {
                userId: session.user.id,
                acceptedAt: { not: null }
              }
            }
          }
        }
      }
    });

    if (!message) {
      return NextResponse.json({ error: 'Message not found' }, { status: 404 });
    }

    // Verify user has access to thread
    const hasAccess = message.thread.userId === session.user.id ||
                      message.thread.collaborators.length > 0;

    if (!hasAccess) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Get all receipts for this message
    const receipts = await prisma.messageReceipt.findMany({
      where: { messageId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        }
      },
      orderBy: [
        { readAt: 'desc' },
        { deliveredAt: 'desc' }
      ]
    });

    // Format receipts
    const formattedReceipts = receipts.map(receipt => ({
      userId: receipt.user.id,
      userName: receipt.user.name || receipt.user.email || 'Unknown',
      userEmail: receipt.user.email || '',
      userImage: receipt.user.image,
      deliveredAt: receipt.deliveredAt,
      readAt: receipt.readAt
    }));

    // Get sender info (if the message has a user association)
    const senderReceipt = receipts.find(r => r.readAt && r.deliveredAt);
    const senderName = senderReceipt?.user.name || senderReceipt?.user.email || 'Unknown';

    return NextResponse.json({
      messageId,
      receipts: formattedReceipts,
      sentAt: message.createdAt,
      senderName,
      summary: {
        total: receipts.length,
        read: receipts.filter(r => r.readAt).length,
        delivered: receipts.filter(r => r.deliveredAt && !r.readAt).length,
        pending: receipts.filter(r => !r.deliveredAt).length
      }
    });
  } catch (error) {
    console.error('Failed to fetch receipts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch receipts' },
      { status: 500 }
    );
  }
}

// Update receipt status (mark as delivered or read)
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
    const { action } = body; // 'delivered' or 'read'

    if (!['delivered', 'read'].includes(action)) {
      return NextResponse.json(
        { error: 'Invalid action. Must be "delivered" or "read"' },
        { status: 400 }
      );
    }

    // Update or create receipt
    const updateData: any = {};
    if (action === 'delivered') {
      updateData.deliveredAt = new Date();
    } else if (action === 'read') {
      updateData.deliveredAt = new Date();
      updateData.readAt = new Date();
    }

    const receipt = await prisma.messageReceipt.upsert({
      where: {
        messageId_userId: {
          messageId,
          userId: session.user.id
        }
      },
      update: updateData,
      create: {
        messageId,
        userId: session.user.id,
        threadId: body.threadId || '',
        ...updateData
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    // Trigger Pusher event for real-time updates
    const pusher = getPusherServer();
    if (pusher) {
      const eventName = action === 'delivered'
        ? PUSHER_EVENTS.MESSAGE_DELIVERED
        : PUSHER_EVENTS.MESSAGE_READ;

      const threadId = body.threadId || receipt.threadId;

      // Broadcast to thread channel
      await pusher.trigger(
        PUSHER_CHANNELS.thread(threadId),
        eventName,
        {
          messageId,
          userId: receipt.user.id,
          userName: receipt.user.name || receipt.user.email,
          deliveredAt: receipt.deliveredAt,
          readAt: receipt.readAt
        }
      );
    }

    return NextResponse.json({
      success: true,
      receipt: {
        userId: receipt.user.id,
        userName: receipt.user.name || receipt.user.email,
        deliveredAt: receipt.deliveredAt,
        readAt: receipt.readAt
      }
    });
  } catch (error) {
    console.error('Failed to update receipt:', error);
    return NextResponse.json(
      { error: 'Failed to update receipt' },
      { status: 500 }
    );
  }
}