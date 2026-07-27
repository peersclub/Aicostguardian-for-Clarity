// Pusher configuration for real-time features
import Pusher from 'pusher';
import PusherClient from 'pusher-js';

// Server-side Pusher instance (for API routes)
let pusherServer: Pusher | null = null;

export const getPusherServer = () => {
  if (!pusherServer && process.env.PUSHER_APP_ID) {
    pusherServer = new Pusher({
      appId: process.env.PUSHER_APP_ID!,
      key: process.env.NEXT_PUBLIC_PUSHER_KEY!,
      secret: process.env.PUSHER_SECRET!,
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
      useTLS: true,
    });
  }
  return pusherServer;
};

// Client-side Pusher instance
let pusherClient: PusherClient | null = null;

export const getPusherClient = () => {
  // Return existing instance if available
  if (pusherClient) {
    return pusherClient;
  }

  // Return null if Pusher is not configured
  if (!process.env.NEXT_PUBLIC_PUSHER_KEY || !process.env.NEXT_PUBLIC_PUSHER_CLUSTER) {
    console.warn('Pusher credentials not configured');
    return null;
  }

  // Enable Pusher logging for debugging
  PusherClient.logToConsole = true;

  console.log('[Pusher Config] Initializing client with:', {
    key: process.env.NEXT_PUBLIC_PUSHER_KEY?.substring(0, 5) + '...',
    cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER,
  });

  pusherClient = new PusherClient(
    process.env.NEXT_PUBLIC_PUSHER_KEY,
    {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER,
      forceTLS: true,
      authEndpoint: '/api/pusher/auth', // For private/presence channels
      // Note: Do NOT set Content-Type header - Pusher uses form-urlencoded by default
    }
  );


  return pusherClient;
};

// Channel naming conventions
export const PUSHER_CHANNELS = {
  // Private channel for each thread
  thread: (threadId: string) => `private-thread-${threadId}`,

  // Presence channel for thread (shows who's online)
  threadPresence: (threadId: string) => `presence-thread-${threadId}`,

  // Private channel for each user (for direct notifications)
  user: (userId: string) => `private-user-${userId}`,

  // Global presence channel (who's online in the app)
  globalPresence: () => 'presence-global',
};

// Event naming conventions
export const PUSHER_EVENTS = {
  // Message events
  MESSAGE_SENT: 'message:sent',
  MESSAGE_DELIVERED: 'message:delivered',
  MESSAGE_READ: 'message:read',

  // Receipt events
  RECEIPT_UPDATED: 'receipt:updated',
  RECEIPTS_FETCH: 'receipts:fetch',

  // Typing events
  TYPING_START: 'typing:start',
  TYPING_STOP: 'typing:stop',

  // Presence events
  USER_JOINED: 'user:joined',
  USER_LEFT: 'user:left',
  PRESENCE_UPDATE: 'presence:update',

  // Thread events
  THREAD_UPDATED: 'thread:updated',
  THREAD_DELETED: 'thread:deleted',
  THREAD_ARCHIVED: 'thread:archived',

  // Access control events
  ACCESS_REVOKED: 'access_revoked',
  ROLE_CHANGED: 'role_changed',
};