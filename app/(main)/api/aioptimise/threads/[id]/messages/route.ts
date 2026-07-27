import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import prisma from '@/lib/prisma';
import { getPusherServer, PUSHER_CHANNELS, PUSHER_EVENTS } from '@/lib/pusher-config';
import { notificationService } from '@/lib/services/notification-service';
import { formatFileSize } from '@/lib/utils/files';

// Force dynamic rendering
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> } | { params: { id: string } }
) {
  try {
    const params = 'then' in context.params ? await context.params : context.params;
    const threadId = params.id;

    // Get pagination parameters from URL
    const searchParams = request.nextUrl.searchParams;
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 50); // Max 50 messages per request
    const cursor = searchParams.get('cursor'); // Message ID to start from
    const direction = searchParams.get('direction') || 'desc'; // 'desc' for newer first, 'asc' for older first

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify thread access (owner OR accepted collaborator)
    const thread = await prisma.aIThread.findUnique({
      where: {
        id: threadId,
        OR: [
          { userId: session.user.id }, // Thread owner
          {
            collaborators: {
              some: {
                userId: session.user.id,
                acceptedAt: { not: null } // Accepted collaborator
              }
            }
          }
        ]
      },
    });

    if (!thread) {
      return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
    }

    // Build where clause for cursor-based pagination
    const whereClause: any = { threadId };

    if (cursor) {
      // Get the cursor message to compare timestamps
      const cursorMessage = await prisma.aIMessage.findUnique({
        where: { id: cursor },
        select: { createdAt: true },
      });

      if (cursorMessage) {
        whereClause.createdAt = direction === 'desc'
          ? { lt: cursorMessage.createdAt } // Get messages older than cursor
          : { gt: cursorMessage.createdAt }; // Get messages newer than cursor
      }
    }

    const messages = await prisma.aIMessage.findMany({
      where: whereClause,
      orderBy: {
        createdAt: direction === 'desc' ? 'desc' : 'asc',
      },
      take: limit + 1, // Take one extra to check if there are more
      select: {
        id: true,
        role: true,
        content: true,
        createdAt: true,
        selectedModel: true,
        selectedProvider: true,
        recommendedModel: true,
        modelReason: true,
        promptTokens: true,
        completionTokens: true,
        totalTokens: true,
        cost: true,
        usageLogId: true,
        isForwarded: true,
        forwardedFromId: true,
        forwardCount: true,
        metadata: true,
        isPinned: true,
        reactions: {
          select: {
            emoji: true,
            userId: true,
            user: {
              select: {
                name: true,
                email: true
              }
            }
          }
        },
        userId: true,
        user: {
          select: {
            name: true,
            image: true,
            email: true,
            statusEmoji: true
          }
        }
      },
    });

    // Fetch attachments separately to handle potential schema mismatch gracefully
    // This ensures messages still load even if AIAttachment model is missing in production
    let attachmentsMap = new Map();
    try {
      const messageIds = messages.map(m => m.id);
      const attachments = await prisma.aIAttachment.findMany({
        where: {
          messageId: { in: messageIds },
          deletedAt: null
        },
        select: {
          id: true,
          messageId: true,
          name: true,
          originalName: true,
          type: true,
          mimeType: true,
          size: true,
          url: true,
          isProcessed: true,
          createdAt: true,
        }
      });

      // Group attachments by messageId
      attachments.forEach(att => {
        if (att.messageId) {
          const existing = attachmentsMap.get(att.messageId) || [];
          attachmentsMap.set(att.messageId, [...existing, att]);
        }
      });
    } catch (e) {
      console.warn('Failed to fetch attachments (schema might be syncing):', e);
      // Continue without attachments
    }

    // Check if there are more messages
    const hasMore = messages.length > limit;
    const messageList = hasMore ? messages.slice(0, -1) : messages;

    // Fetch CO2 data for messages that have usageLogId
    const usageLogIds = messageList
      .map(m => m.usageLogId)
      .filter((id): id is string => id !== null);

    const usageLogs = usageLogIds.length > 0
      ? await prisma.usageLog.findMany({
        where: {
          id: { in: usageLogIds }
        },
        select: {
          id: true,
          co2EmissionsGrams: true,
          energyConsumptionKwh: true,
          co2SavedGrams: true,
        }
      })
      : [];

    // Create a map of usageLogId -> CO2 data
    const co2Map = new Map(
      usageLogs.map(log => [log.id, {
        co2EmissionsGrams: log.co2EmissionsGrams,
        energyConsumptionKwh: log.energyConsumptionKwh,
        co2SavedGrams: log.co2SavedGrams,
      }])
    );

    // Normalize message roles and add CO2 data
    const normalizedMessages = messageList.map(message => ({
      ...message,
      role: message.role.toLowerCase() as 'user' | 'assistant' | 'system',
      timestamp: message.createdAt,
      co2EmissionsGrams: message.usageLogId ? co2Map.get(message.usageLogId)?.co2EmissionsGrams || 0 : undefined,
      energyConsumptionKwh: message.usageLogId ? co2Map.get(message.usageLogId)?.energyConsumptionKwh || 0 : undefined,
      co2SavedGrams: message.usageLogId ? co2Map.get(message.usageLogId)?.co2SavedGrams || 0 : undefined,
      // Map attachments from separate query
      attachments: attachmentsMap.get(message.id)?.map((att: any) => ({
        ...att,
        url: att.url || `/api/aioptimise/upload?attachmentId=${att.id}&download=true`,
        sizeFormatted: formatFileSize(att.size),
      })) || [],
      // Normalize reactions
      reactions: (message as any).reactions?.reduce((acc: any[], reaction: any) => {
        const existing = acc.find((r: any) => r.emoji === reaction.emoji);
        if (existing) {
          existing.count++;
          existing.users.push({ userId: reaction.userId, name: reaction.user.name, email: reaction.user.email });
          if (reaction.userId === session.user.id) existing.hasReacted = true;
        } else {
          acc.push({
            emoji: reaction.emoji,
            count: 1,
            hasReacted: reaction.userId === session.user.id,
            users: [{ userId: reaction.userId, name: reaction.user.name, email: reaction.user.email }]
          });
        }
        return acc;
      }, []) || [],
    }));

    // Get the cursor for next page (last message in current page)
    const nextCursor = messageList.length > 0 ? messageList[messageList.length - 1].id : null;

    return NextResponse.json({
      messages: normalizedMessages,
      hasMore,
      nextCursor: hasMore ? nextCursor : null,
    });
  } catch (error: any) {
    console.error('Failed to fetch messages:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch messages',
        details: error?.message || String(error),
        stack: process.env.NODE_ENV === 'development' ? error?.stack : undefined
      },
      { status: 500 }
    );
  }
}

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

    // Verify thread access (owner OR accepted collaborator)
    const thread = await prisma.aIThread.findUnique({
      where: {
        id: threadId,
        OR: [
          { userId: session.user.id }, // Thread owner
          {
            collaborators: {
              some: {
                userId: session.user.id,
                acceptedAt: { not: null } // Accepted collaborator
              }
            }
          }
        ]
      },
    });

    if (!thread) {
      return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
    }

    const body = await request.json();
    const { role, content, attachments, isHumanMessage } = body;

    // Create the message
    const message = await prisma.aIMessage.create({
      data: {
        threadId,
        role: role.toUpperCase(),
        content,
        // Mark as human-to-human message if specified
        metadata: isHumanMessage ? { isHumanMessage: true } : undefined,
        userId: session.user.id,
      },
    });

    // Create message receipts for all thread collaborators (WhatsApp-style)
    // Get all collaborators who should receive this message
    const collaborators = await prisma.threadCollaborator.findMany({
      where: {
        threadId,
        acceptedAt: { not: null },
        userId: { not: session.user.id } // Exclude the sender
      },
      select: { userId: true, user: { select: { name: true, email: true } } }
    });

    // Create receipt for the sender (immediately marked as read)
    await prisma.messageReceipt.create({
      data: {
        messageId: message.id,
        userId: session.user.id,
        threadId,
        deliveredAt: new Date(),
        readAt: new Date() // Sender's own message is immediately "read"
      }
    });

    // Create receipts for all collaborators (not yet delivered or read)
    if (collaborators.length > 0) {
      await prisma.messageReceipt.createMany({
        data: collaborators.map(collab => ({
          messageId: message.id,
          userId: collab.userId,
          threadId,
          // Leave deliveredAt and readAt as null - will be set when user receives/reads
        }))
      });
    }

    // Trigger Pusher event to notify all collaborators in real-time
    const pusher = getPusherServer();
    if (pusher) {
      try {
        const channelName = PUSHER_CHANNELS.thread(threadId);
        await pusher.trigger(channelName, PUSHER_EVENTS.MESSAGE_SENT, {
          id: message.id,
          threadId,
          role: message.role.toLowerCase(),
          content: message.content,
          timestamp: message.createdAt,
          senderId: session.user.id,
          senderName: session.user.name || session.user.email,
          isHumanMessage: isHumanMessage || false,
        });
        console.log('[Messages API] Pusher event sent to channel:', channelName);
      } catch (pusherError) {
        // Log but don't fail the request if Pusher fails
        console.error('[Messages API] Pusher event failed:', pusherError);
      }
    } else {
      console.log('[Messages API] Pusher not configured, skipping real-time notification');
    }

    // --- NOTIFICATION LOGIC ---

    // 1. Detect Mentions (@Name)
    const mentionRegex = /@(\w+)/g;
    const mentions = [...content.matchAll(mentionRegex)].map(match => match[1]);

    if (mentions.length > 0) {
      for (const mentionedName of mentions) {
        // Find collaborator with this name (case-insensitive partial match)
        const normalizedMention = mentionedName.replace(/_/g, ' ');
        let targetUser = collaborators.find(c =>
          c.user.name?.toLowerCase().includes(normalizedMention.toLowerCase()) ||
          c.user.email?.toLowerCase().includes(mentionedName.toLowerCase())
        );

        // If not found in thread collaborators, check organization members
        if (!targetUser) {
          const orgMember = await prisma.user.findFirst({
            where: {
              organizationId: thread.organizationId,
              OR: [
                { name: { contains: normalizedMention, mode: 'insensitive' } },
                { email: { contains: mentionedName, mode: 'insensitive' } }
              ]
            }
          });

          // Auto-invite the org member to the thread
          if (orgMember) {
            await prisma.threadCollaborator.create({
              data: {
                threadId,
                userId: orgMember.id,
                role: 'VIEWER',
                invitedBy: session.user.id,
                acceptedAt: new Date() // Auto-accept for mentioned users
              }
            });

            // Send share notification instead of mention (they're being added)
            await notificationService.sendThreadShareNotification(
              session.user.id,
              orgMember.id,
              threadId,
              thread.title
            );

            console.log(`[Mentions] Auto-invited ${orgMember.name || orgMember.email} to thread ${threadId}`);
            continue; // Skip mention notification since we sent a share notification
          }
        }

        if (targetUser) {
          await notificationService.sendMentionNotification(
            session.user.id,
            targetUser.userId,
            threadId,
            content,
            thread.title
          );
        }
      }
    }

    // 2. Notify all collaborators about new human message (if not mentioned)
    // This acts as a "Reply" notification
    if (isHumanMessage) {
      for (const collaborator of collaborators) {
        // Skip if already notified via mention
        const isMentioned = mentions.some(m =>
          collaborator.user.name?.toLowerCase().includes(m.toLowerCase()) ||
          collaborator.user.email?.toLowerCase().includes(m.toLowerCase())
        );

        if (!isMentioned) {
          // We could add a specific 'reply' notification type here if needed
          // For now, we rely on the real-time Pusher event for general updates
          // But for email notifications on replies, we could add:
          /*
          await notificationService.sendNotification({
            type: 'reply',
            title: 'New Reply in Thread',
            message: `${session.user.name} replied in "${thread.title}"`,
            severity: 'info',
            userId: collaborator.userId,
            timestamp: new Date(),
            metadata: { threadId, threadTitle: thread.title }
          });
          */
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: {
        ...message,
        role: message.role.toLowerCase(),
        timestamp: message.createdAt // Map createdAt to timestamp for UI compatibility
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Failed to create message:', error);
    return NextResponse.json(
      { error: 'Failed to create message' },
      { status: 500 }
    );
  }
}