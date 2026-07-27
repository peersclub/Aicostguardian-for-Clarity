import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRealtimeService } from './useRealtimeService';
import { PUSHER_EVENTS } from '@/lib/pusher-config';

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

export const useMessageReceipts = (threadId: string | null) => {
  const { data: session } = useSession();
  const [receipts, setReceipts] = useState<Map<string, MessageReceipt[]>>(new Map());
  const { bind, unbind, isConnected } = useRealtimeService({ threadId });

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

  useEffect(() => {
    if (!session || !threadId) return;

    // Handle delivered event
    const handleDelivered = (data: ReceiptUpdate) => {
      updateReceipt(data.messageId, data.userId, {
        deliveredAt: data.deliveredAt,
        userName: data.userName,
      });
    };

    // Handle read event
    const handleRead = (data: ReceiptUpdate) => {
      updateReceipt(data.messageId, data.userId, {
        readAt: data.readAt,
        deliveredAt: data.deliveredAt,
        userName: data.userName,
      });
    };

    bind('thread', PUSHER_EVENTS.MESSAGE_DELIVERED, handleDelivered);
    bind('thread', PUSHER_EVENTS.MESSAGE_READ, handleRead);

    return () => {
      unbind('thread', PUSHER_EVENTS.MESSAGE_DELIVERED, handleDelivered);
      unbind('thread', PUSHER_EVENTS.MESSAGE_READ, handleRead);
    };
  }, [session, threadId, bind, unbind, updateReceipt]);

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
    redisEnabled: true, // Pusher is always "redis-enabled"
  };
};