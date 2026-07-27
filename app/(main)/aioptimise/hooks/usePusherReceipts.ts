import { useState, useEffect, useRef, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { getPusherClient, PUSHER_CHANNELS, PUSHER_EVENTS } from '@/lib/pusher-config';
import type { Channel } from 'pusher-js';

export interface MessageReceipt {
  messageId: string;
  userId: string;
  userName: string;
  userEmail?: string;
  userImage?: string;
  deliveredAt?: Date | string;
  readAt?: Date | string;
}

interface ReceiptUpdate {
  messageId: string;
  userId: string;
  userName: string;
  deliveredAt?: Date;
  readAt?: Date;
}

interface IncomingMessage {
  id: string;
  threadId: string;
  role: string;
  content: string;
  timestamp: string;
  senderId: string;
  senderName: string;
  isHumanMessage: boolean;
}

interface UsePusherReceiptsOptions {
  onNewMessage?: (message: IncomingMessage) => void;
}

export const usePusherReceipts = (threadId: string | null, options?: UsePusherReceiptsOptions) => {
  const { data: session } = useSession();
  const [receipts, setReceipts] = useState<Map<string, MessageReceipt[]>>(new Map());
  const [isConnected, setIsConnected] = useState(false);
  const [redisEnabled, setRedisEnabled] = useState(true); // Pusher always works
  const channelRef = useRef<Channel | null>(null);
  const pusherRef = useRef<ReturnType<typeof getPusherClient> | null>(null);
  const onNewMessageRef = useRef(options?.onNewMessage);

  // Keep the callback ref updated
  useEffect(() => {
    onNewMessageRef.current = options?.onNewMessage;
  }, [options?.onNewMessage]);

  // Extract user ID to use as stable dependency (session object changes frequently)
  const currentUserId = (session?.user as any)?.id;

  useEffect(() => {
    // Only run on client side
    if (typeof window === 'undefined') {
      return;
    }

    // Skip if Pusher is not configured
    if (!process.env.NEXT_PUBLIC_PUSHER_KEY) {
      setIsConnected(false);
      setRedisEnabled(false);
      return;
    }

    if (!currentUserId || !threadId || threadId.length < 10) {
      return;
    }

    // Initialize Pusher client
    const pusher = getPusherClient();
    if (!pusher) {
      console.warn('Pusher client not initialized - missing credentials');
      return;
    }
    pusherRef.current = pusher;

    // Subscribe to thread channel
    const channelName = PUSHER_CHANNELS.thread(threadId);
    const channel = pusher.subscribe(channelName);
    channelRef.current = channel;

    // Connection status handlers
    pusher.connection.bind('connected', () => {
      console.log('✅ Pusher connected');
      setIsConnected(true);
    });

    pusher.connection.bind('disconnected', () => {
      console.log('❌ Pusher disconnected');
      setIsConnected(false);
    });

    pusher.connection.bind('error', (error: any) => {
      console.error('Pusher connection error:', error);
      setIsConnected(false);
    });

    // Bind to receipt events
    channel.bind(PUSHER_EVENTS.MESSAGE_DELIVERED, (data: ReceiptUpdate) => {
      updateReceipt(data.messageId, data.userId, {
        deliveredAt: data.deliveredAt,
        userName: data.userName,
      });
    });

    channel.bind(PUSHER_EVENTS.MESSAGE_READ, (data: ReceiptUpdate) => {
      updateReceipt(data.messageId, data.userId, {
        readAt: data.readAt,
        deliveredAt: data.deliveredAt,
        userName: data.userName,
      });
    });

    channel.bind(PUSHER_EVENTS.RECEIPT_UPDATED, (data: {
      messageId: string;
      receipts: MessageReceipt[]
    }) => {
      setReceipts(prev => {
        const newMap = new Map(prev);
        newMap.set(data.messageId, data.receipts);
        return newMap;
      });
    });

    // Listen for new messages from collaborators
    channel.bind(PUSHER_EVENTS.MESSAGE_SENT, (data: IncomingMessage) => {
      // Only process messages from other users (not our own)
      // currentUserId is from the outer scope (extracted from session)
      // ALWAYS process system messages regardless of senderId check
      if (data.senderId !== currentUserId || data.senderId === 'system') {
        console.log('[Pusher] 📨 New message received:', {
          sender: data.senderName,
          isSystem: data.senderId === 'system'
        });
        onNewMessageRef.current?.(data);
      }
    });

    // Subscribe successful
    channel.bind('pusher:subscription_succeeded', () => {
      console.log(`✅ Subscribed to thread: ${threadId}`);
    });

    // Cleanup
    return () => {
      if (channelRef.current) {
        console.log(`[Pusher] Unsubscribing from thread: ${threadId}`);
        channelRef.current.unbind_all();
        pusher.unsubscribe(channelName);
      }
      // DO NOT disconnect the global Pusher client!
      // pusher.disconnect(); 
    };
  }, [currentUserId, threadId]); // Use currentUserId instead of session for stable dependency

  const updateReceipt = useCallback((
    messageId: string,
    userId: string,
    update: Partial<MessageReceipt>
  ) => {
    setReceipts(prev => {
      const newMap = new Map(prev);
      const messageReceipts = newMap.get(messageId) || [];

      const existingIndex = messageReceipts.findIndex(r => r.userId === userId);
      if (existingIndex >= 0) {
        messageReceipts[existingIndex] = {
          ...messageReceipts[existingIndex],
          ...update,
        };
      } else {
        messageReceipts.push({
          messageId,
          userId,
          userName: update.userName || 'Unknown',
          ...update,
        });
      }

      newMap.set(messageId, [...messageReceipts]);
      return newMap;
    });
  }, []);

  // Mark message as delivered
  const markAsDelivered = useCallback(async (messageId: string) => {
    if (!threadId) return;

    try {
      await fetch(`/api/aioptimise/messages/${messageId}/receipts`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delivered', threadId }),
      });
    } catch (error) {
      console.error('Failed to mark as delivered:', error);
    }
  }, [threadId]);

  // Mark message as read
  const markAsRead = useCallback(async (messageId: string) => {
    if (!threadId) return;

    try {
      await fetch(`/api/aioptimise/messages/${messageId}/receipts`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'read', threadId }),
      });
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  }, [threadId]);

  // Fetch receipts for a message
  const fetchReceipts = useCallback(async (messageId: string) => {
    try {
      const res = await fetch(`/api/aioptimise/messages/${messageId}/receipts`);
      if (res.ok) {
        const data = await res.json();
        setReceipts(prev => {
          const newMap = new Map(prev);
          newMap.set(messageId, data.receipts);
          return newMap;
        });
        return data.receipts;
      }
    } catch (error) {
      console.error('Failed to fetch receipts:', error);
    }
  }, []);

  // Get status for a message
  const getMessageStatus = useCallback((messageId: string): 'sending' | 'sent' | 'delivered' | 'read' => {
    const messageReceipts = receipts.get(messageId);
    if (!messageReceipts || messageReceipts.length === 0) return 'sent';

    const hasRead = messageReceipts.some(r => r.readAt);
    const allRead = messageReceipts.every(r => r.readAt);
    const hasDelivered = messageReceipts.some(r => r.deliveredAt);
    const allDelivered = messageReceipts.every(r => r.deliveredAt);

    if (allRead || hasRead) return 'read';
    if (allDelivered || hasDelivered) return 'delivered';
    return 'sent';
  }, [receipts]);

  // Get receipt counts
  const getReceiptCounts = useCallback((messageId: string) => {
    const messageReceipts = receipts.get(messageId) || [];
    return {
      total: messageReceipts.length,
      delivered: messageReceipts?.filter(r => r.deliveredAt && !r.readAt)?.length ?? 0,
      read: messageReceipts?.filter(r => r.readAt)?.length ?? 0,
      pending: messageReceipts?.filter(r => !r.deliveredAt)?.length ?? 0,
    };
  }, [receipts]);

  return {
    receipts,
    markAsDelivered,
    markAsRead,
    fetchReceipts,
    getMessageStatus,
    getReceiptCounts,
    updateReceipt,
    isConnected,
    redisEnabled, // Always true with Pusher
  };
};