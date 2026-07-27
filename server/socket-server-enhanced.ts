import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { parse } from 'cookie';
import { prisma } from '../lib/prisma';
import Redis from 'ioredis';
import { Redis as UpstashRedis } from '@upstash/redis';

// Types
interface SessionUser {
  id: string;
  email: string;
  name: string;
  image?: string;
  organizationId?: string;
}

interface PresenceData {
  userId: string;
  threadId: string;
  status: 'active' | 'idle' | 'typing';
  lastSeen: Date;
  cursorPosition?: { x: number; y: number };
  metadata?: any;
}

interface TypingData {
  threadId: string;
  userId: string;
  userName: string;
  isTyping: boolean;
}

interface MessageData {
  threadId: string;
  message: any;
  userId: string;
}

// Redis clients with error handling (supports both traditional Redis and Upstash)
let redis: Redis | UpstashRedis | null = null;
let pubClient: Redis | UpstashRedis | null = null;
let subClient: Redis | null = null;
let redisConnected = false;
let isUpstash = false;

// Initialize Redis with proper error handling
function initializeRedis() {
  try {
    // Check for Upstash Redis first (HTTP-based)
    if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
      console.log('🔄 Initializing Upstash Redis (HTTP)...');

      redis = new UpstashRedis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
      });

      // For Upstash, we use the same client for pub/sub since it's HTTP-based
      pubClient = redis;
      isUpstash = true;
      redisConnected = true;

      console.log('✅ Upstash Redis initialized successfully');
      return true;
    }

    // Fall back to traditional Redis (TCP-based)
    if (!process.env.REDIS_HOST) {
      console.log('⚠️  Redis not configured - using in-memory fallback');
      return false;
    }

    console.log('🔄 Initializing traditional Redis (TCP)...');

    redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD,
      retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        console.log(`Redis retry attempt ${times}, waiting ${delay}ms`);
        if (times > 10) {
          console.error('❌ Redis connection failed after 10 attempts');
          return null; // Stop retrying
        }
        return delay;
      },
      enableOfflineQueue: false,
    });

    pubClient = redis.duplicate();
    subClient = redis.duplicate();

    // Handle Redis events
    redis.on('connect', () => {
      console.log('✅ Traditional Redis connected successfully');
      redisConnected = true;
    });

    redis.on('error', (err) => {
      console.error('❌ Redis error:', err.message);
      redisConnected = false;
    });

    redis.on('close', () => {
      console.log('⚠️  Redis connection closed');
      redisConnected = false;
    });

    return true;
  } catch (error) {
    console.error('❌ Failed to initialize Redis:', error);
    return false;
  }
}

// Store active connections (works without Redis)
const activeConnections = new Map<string, Set<string>>(); // userId -> Set of socketIds
const socketUserMap = new Map<string, SessionUser>(); // socketId -> user
const threadPresence = new Map<string, Set<string>>(); // threadId -> Set of userIds
const typingUsers = new Map<string, Set<string>>(); // threadId -> Set of userIds

export class EnhancedSocketServer {
  private io: SocketIOServer;
  private userSockets: Map<string, string> = new Map() // Map of userId to primary socketId
  private redisEnabled: boolean;

  constructor(httpServer: HTTPServer) {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        credentials: true,
      },
      transports: ['websocket', 'polling'],
      pingTimeout: 60000,
      pingInterval: 25000,
    });

    // Initialize Redis (optional)
    this.redisEnabled = initializeRedis();

    // Only setup pub/sub for traditional Redis (not Upstash HTTP)
    if (this.redisEnabled && subClient && !isUpstash) {
      this.setupRedisSubscriptions();
    }

    this.setupSocketHandlers();

    console.log('✅ Enhanced Socket.IO server initialized');
    console.log(`   Redis: ${this.redisEnabled ? (isUpstash ? 'Enabled (Upstash)' : 'Enabled (Traditional)') : 'Disabled (in-memory mode)'}`);
  }

  private setupRedisSubscriptions() {
    if (!subClient || isUpstash) return;

    // Subscribe to Redis channels for cross-server communication (Traditional Redis only)
    subClient.subscribe('thread:message', 'thread:typing', 'thread:presence', (err) => {
      if (err) {
        console.error('Failed to subscribe to Redis channels:', err);
      } else {
        console.log('✅ Subscribed to Redis channels');
      }
    });

    subClient.on('message', (channel, message) => {
      try {
        const data = JSON.parse(message);

        switch (channel) {
          case 'thread:message':
            this.broadcastToThread(data.threadId, 'message:new', data);
            break;
          case 'thread:typing':
            this.broadcastToThread(data.threadId, 'typing:update', data);
            break;
          case 'thread:presence':
            this.broadcastToThread(data.threadId, 'presence:update', data);
            break;
        }
      } catch (error) {
        console.error('Error processing Redis message:', error);
      }
    });
  }

  private async authenticateSocket(socket: Socket): Promise<SessionUser | null> {
    try {
      // Development mode: Allow demo users
      if (process.env.NODE_ENV === 'development') {
        const demoUserId = socket.handshake.query.demoUserId as string;
        if (demoUserId) {
          return {
            id: demoUserId,
            email: `${demoUserId}@demo.local`,
            name: `Demo User ${demoUserId.slice(-4)}`,
            organizationId: 'demo-org'
          };
        }
      }

      // Production mode: Use session authentication
      const cookies = socket.handshake.headers.cookie;
      if (!cookies) {
        console.log('No cookies found in socket handshake');
        return null;
      }

      const parsedCookies = parse(cookies);
      const sessionToken = parsedCookies['next-auth.session-token'] ||
        parsedCookies['__Secure-next-auth.session-token'];

      if (!sessionToken) {
        console.log('No session token found');
        return null;
      }

      // Validate session
      const session = await prisma.session.findUnique({
        where: { sessionToken },
        include: { user: true },
      });

      if (!session || session.expires < new Date()) {
        console.log('Session expired or not found');
        return null;
      }

      return {
        id: session.user.id,
        email: session.user.email!,
        name: session.user.name || session.user.email!,
        image: session.user.image || undefined,
        organizationId: (session.user as any).organizationId,
      };
    } catch (error) {
      console.error('Socket authentication error:', error);
      return null;
    }
  }

  private setupSocketHandlers() {
    // Middleware for authentication
    this.io.use(async (socket, next) => {
      const user = await this.authenticateSocket(socket);

      if (!user && process.env.NODE_ENV === 'production') {
        return next(new Error('Authentication failed'));
      }

      // For development: allow connection with demo user
      if (!user && process.env.NODE_ENV === 'development') {
        console.log('⚠️  Auth failed - using demo user for development');
        (socket as any).user = {
          id: 'demo-' + Math.random().toString(36).substr(2, 9),
          email: 'demo@example.com',
          name: 'Demo User',
          organizationId: 'demo-org'
        };
      } else {
        (socket as any).user = user;
      }

      next();
    });

    this.io.on('connection', (socket) => {
      const user = (socket as any).user as SessionUser;
      console.log(`👤 User ${user.name} connected (${socket.id})`);

      // Track connection
      this.trackConnection(socket.id, user);

      // Handle thread operations
      socket.on('thread:join', async (threadId: string) => {
        await this.handleThreadJoin(socket, threadId, user);
      });

      socket.on('thread:leave', async (threadId: string) => {
        await this.handleThreadLeave(socket, threadId, user);
      });

      // Handle typing indicators
      socket.on('typing:start', async (data: { threadId: string }) => {
        await this.handleTypingStart(socket, data.threadId, user);
      });

      socket.on('typing:stop', async (data: { threadId: string }) => {
        await this.handleTypingStop(socket, data.threadId, user);
      });

      // Handle messages
      socket.on('message:send', async (data: MessageData) => {
        await this.handleMessageSend(socket, data, user);
      });

      // Handle message status updates (WhatsApp-style receipts)
      socket.on('message:delivered', async (data: { messageId: string; threadId: string }) => {
        await this.handleMessageDelivered(socket, data, user);
      });

      socket.on('message:read', async (data: { messageId: string; threadId: string }) => {
        await this.handleMessageRead(socket, data, user);
      });

      socket.on('receipts:fetch', async (data: { messageId: string }) => {
        await this.handleFetchReceipts(socket, data, user);
      });

      // Handle presence
      socket.on('presence:update', async (data: Partial<PresenceData>) => {
        await this.handlePresenceUpdate(socket, data, user);
      });

      socket.on('cursor:move', async (data: any) => {
        await this.handleCursorMove(socket, data, user);
      });

      // Handle thread status changes (archive/delete/restore)
      socket.on('thread:archive', async (data: any) => {
        await this.handleThreadArchive(socket, data, user);
      });

      socket.on('thread:delete', async (data: any) => {
        await this.handleThreadDelete(socket, data, user);
      });

      socket.on('thread:restore', async (data: any) => {
        await this.handleThreadRestore(socket, data, user);
      });

      socket.on('thread:cancel-action', async (data: { threadId: string; action: string }) => {
        await this.handleCancelAction(socket, data, user);
      });

      // Handle disconnection
      socket.on('disconnect', () => {
        this.handleDisconnect(socket, user);
      });

      // Send initial connection success with server status
      socket.emit('connected', {
        userId: user.id,
        socketId: socket.id,
        serverStatus: {
          redis: redisConnected,
          mode: process.env.NODE_ENV,
          features: {
            presence: true,
            typing: true,
            collaboration: true,
            cursor: true,
          }
        }
      });

      // Expose socket for debugging in development
      if (process.env.NODE_ENV === 'development') {
        (global as any).socketDebug = {
          connections: activeConnections,
          presence: threadPresence,
          typing: typingUsers,
        };
      }
    });
  }

  private trackConnection(socketId: string, user: SessionUser) {
    // Add to active connections
    if (!activeConnections.has(user.id)) {
      activeConnections.set(user.id, new Set());
    }
    activeConnections.get(user.id)!.add(socketId);
    socketUserMap.set(socketId, user);

    // Emit connection stats
    this.io.emit('stats:connections', {
      total: socketUserMap.size,
      unique: activeConnections.size,
    });
  }

  private async handleThreadJoin(socket: Socket, threadId: string, user: SessionUser) {
    try {
      console.log(`Thread join: ${user.name} -> ${threadId}`);

      // For development: Skip access check if demo user
      const isDemoUser = user.id.startsWith('demo-');
      const hasAccess = isDemoUser || await this.verifyThreadAccess(threadId, user.id);

      if (!hasAccess) {
        socket.emit('error', {
          message: 'Access denied to thread',
          code: 'THREAD_ACCESS_DENIED'
        });
        return;
      }

      // Join socket room
      socket.join(`thread:${threadId}`);

      // Track presence
      if (!threadPresence.has(threadId)) {
        threadPresence.set(threadId, new Set());
      }
      threadPresence.get(threadId)!.add(user.id);

      // Update presence in database (skip for demo users)
      if (!isDemoUser) {
        await prisma.threadPresence.upsert({
          where: {
            threadId_userId: {
              threadId: threadId,
              userId: user.id,
            },
          },
          update: {
            status: 'active',
            lastSeen: new Date(),
            socketId: socket.id,
          },
          create: {
            threadId: threadId,
            userId: user.id,
            status: 'active',
            socketId: socket.id,
          },
        }).catch(err => {
          console.error('Failed to update presence in DB:', err);
        });
      }

      // Get current presence list
      const presence = await this.getThreadPresence(threadId);

      // Notify others in thread
      socket.to(`thread:${threadId}`).emit('user:joined', {
        userId: user.id,
        userName: user.name,
        userImage: user.image,
        timestamp: new Date(),
      });

      // Send current presence to joining user
      socket.emit('presence:list', presence);

      // Publish to Redis if available
      if (redisConnected && pubClient) {
        await pubClient.publish('thread:presence', JSON.stringify({
          threadId,
          userId: user.id,
          action: 'join',
          presence,
        })).catch(err => {
          console.error('Failed to publish to Redis:', err);
        });
      }

      console.log(`✅ User joined thread: ${threadId} (${presence.length} users online)`);

    } catch (error) {
      console.error('Error joining thread:', error);
      socket.emit('error', {
        message: 'Failed to join thread',
        code: 'THREAD_JOIN_ERROR'
      });
    }
  }

  private async handleThreadLeave(socket: Socket, threadId: string, user: SessionUser) {
    try {
      // Leave socket room
      socket.leave(`thread:${threadId}`);

      // Remove from presence tracking
      threadPresence.get(threadId)?.delete(user.id);
      typingUsers.get(threadId)?.delete(user.id);

      // Update database (skip for demo users)
      if (!user.id.startsWith('demo-')) {
        await prisma.threadPresence.deleteMany({
          where: {
            threadId: threadId,
            userId: user.id,
          },
        }).catch(err => {
          console.error('Failed to remove presence from DB:', err);
        });
      }

      // Notify others
      socket.to(`thread:${threadId}`).emit('user:left', {
        userId: user.id,
        timestamp: new Date(),
      });

      // Publish to Redis if available
      if (redisConnected && pubClient) {
        await pubClient.publish('thread:presence', JSON.stringify({
          threadId,
          userId: user.id,
          action: 'leave',
        })).catch(err => {
          console.error('Failed to publish to Redis:', err);
        });
      }

      console.log(`User left thread: ${threadId}`);

    } catch (error) {
      console.error('Error leaving thread:', error);
    }
  }

  private async handleTypingStart(socket: Socket, threadId: string, user: SessionUser) {
    // Track typing user
    if (!typingUsers.has(threadId)) {
      typingUsers.set(threadId, new Set());
    }
    typingUsers.get(threadId)!.add(user.id);

    // Broadcast to thread
    const typingData: TypingData = {
      threadId,
      userId: user.id,
      userName: user.name,
      isTyping: true,
    };

    socket.to(`thread:${threadId}`).emit('typing:update', typingData);

    // Publish to Redis if available
    if (redisConnected && pubClient) {
      await pubClient.publish('thread:typing', JSON.stringify(typingData)).catch(console.error);
    }

    // Auto-stop typing after 5 seconds
    setTimeout(() => {
      this.handleTypingStop(socket, threadId, user);
    }, 5000);
  }

  private async handleTypingStop(socket: Socket, threadId: string, user: SessionUser) {
    // Remove from typing users
    typingUsers.get(threadId)?.delete(user.id);

    // Broadcast to thread
    const typingData: TypingData = {
      threadId,
      userId: user.id,
      userName: user.name,
      isTyping: false,
    };

    socket.to(`thread:${threadId}`).emit('typing:update', typingData);

    // Publish to Redis if available
    if (redisConnected && pubClient) {
      await pubClient.publish('thread:typing', JSON.stringify(typingData)).catch(console.error);
    }
  }

  private async handleMessageSend(socket: Socket, data: MessageData, user: SessionUser) {
    try {
      // For demo users, skip database operations
      if (user.id.startsWith('demo-')) {
        // Just broadcast to other users
        this.io.to(`thread:${data.threadId}`).emit('message:new', {
          threadId: data.threadId,
          message: {
            id: 'demo-msg-' + Date.now(),
            content: data.message.content,
            role: 'USER',
            user: {
              id: user.id,
              name: user.name,
              image: user.image,
            },
            createdAt: new Date(),
          },
        });
        return;
      }

      // Verify access
      const hasAccess = await this.verifyThreadAccess(data.threadId, user.id);
      if (!hasAccess) {
        socket.emit('error', {
          message: 'Cannot send message to this thread',
          code: 'MESSAGE_ACCESS_DENIED'
        });
        return;
      }

      // Save message to database
      const message = await prisma.aIMessage.create({
        data: {
          threadId: data.threadId,
          role: 'USER' as const,
          content: data.message.content,
          metadata: data.message.metadata || {},
        },
      });

      // Update thread
      await prisma.aIThread.update({
        where: { id: data.threadId },
        data: {
          lastMessageAt: new Date(),
          messageCount: { increment: 1 },
        },
      });

      // Broadcast to all users in thread
      this.io.to(`thread:${data.threadId}`).emit('message:new', {
        threadId: data.threadId,
        message: {
          ...message,
          user: {
            id: user.id,
            name: user.name,
            image: user.image,
          },
        },
      });

      // Stop typing indicator
      await this.handleTypingStop(socket, data.threadId, user);

      // Publish to Redis if available
      if (redisConnected && pubClient) {
        await pubClient.publish('thread:message', JSON.stringify({
          threadId: data.threadId,
          message,
          userId: user.id,
        })).catch(console.error);
      }

    } catch (error) {
      console.error('Error sending message:', error);
      socket.emit('error', {
        message: 'Failed to send message',
        code: 'MESSAGE_SEND_ERROR'
      });
    }
  }

  private async handlePresenceUpdate(socket: Socket, data: Partial<PresenceData>, user: SessionUser) {
    if (!data.threadId) return;

    try {
      // Skip DB operations for demo users
      if (!user.id.startsWith('demo-')) {
        await prisma.threadPresence.upsert({
          where: {
            threadId_userId: {
              threadId: data.threadId,
              userId: user.id,
            },
          },
          update: {
            status: data.status || 'active',
            lastSeen: new Date(),
            cursorPosition: data.cursorPosition,
          },
          create: {
            threadId: data.threadId,
            userId: user.id,
            status: data.status || 'active',
            lastSeen: new Date(),
            cursorPosition: data.cursorPosition,
          },
        }).catch(err => {
          console.error('Failed to update presence:', err);
        });
      }

      // Broadcast to thread
      socket.to(`thread:${data.threadId}`).emit('presence:update', {
        userId: user.id,
        ...data,
      });

    } catch (error) {
      console.error('Error updating presence:', error);
    }
  }

  private async handleCursorMove(socket: Socket, data: any, user: SessionUser) {
    if (!data.threadId || !data.position) return;

    // Throttle cursor updates
    socket.to(`thread:${data.threadId}`).emit('cursor:move', {
      userId: user.id,
      position: data.position,
      color: data.color || this.getUserColor(user.id),
      userName: user.name,
    });
  }

  private handleDisconnect(socket: Socket, user: SessionUser) {
    console.log(`👤 User ${user.name} disconnected (${socket.id})`);

    // Remove from active connections
    activeConnections.get(user.id)?.delete(socket.id);
    if (activeConnections.get(user.id)?.size === 0) {
      activeConnections.delete(user.id);
    }
    socketUserMap.delete(socket.id);

    // Update presence for all threads
    const rooms = Array.from(socket.rooms).filter(room => room.startsWith('thread:'));
    rooms.forEach(room => {
      const threadId = room.replace('thread:', '');

      // Remove from presence if no other connections
      if (!activeConnections.has(user.id)) {
        threadPresence.get(threadId)?.delete(user.id);
        typingUsers.get(threadId)?.delete(user.id);

        // Notify others
        socket.to(room).emit('user:disconnected', {
          userId: user.id,
          timestamp: new Date(),
        });

        // Update database (skip for demo users)
        if (!user.id.startsWith('demo-')) {
          prisma.threadPresence.deleteMany({
            where: {
              threadId: threadId,
              userId: user.id,
            },
          }).catch(console.error);
        }
      }
    });

    // Emit connection stats
    this.io.emit('stats:connections', {
      total: socketUserMap.size,
      unique: activeConnections.size,
    });
  }

  // Helper methods
  private async verifyThreadAccess(threadId: string, userId: string): Promise<boolean> {
    try {
      const thread = await prisma.aIThread.findFirst({
        where: {
          id: threadId,
          OR: [
            { userId },
            {
              collaborators: {
                some: {
                  userId,
                  acceptedAt: { not: null }
                },
              },
            },
            { shareId: { not: null } }, // Public threads
          ],
        },
      });

      return !!thread;
    } catch (error) {
      console.error('Error verifying thread access:', error);
      return false;
    }
  }

  private async getThreadPresence(threadId: string) {
    // For in-memory mode, just return current users
    if (!redisConnected || threadPresence.get(threadId)?.size === 0) {
      const users = Array.from(threadPresence.get(threadId) || []).map(userId => {
        const connections = Array.from(activeConnections.get(userId) || []);
        const socketId = connections[0];
        const user = socketId ? socketUserMap.get(socketId) : null;

        return {
          userId,
          userName: user?.name || 'Unknown',
          userImage: user?.image,
          status: 'active',
          lastSeen: new Date(),
        };
      });
      return users;
    }

    try {
      const presence = await prisma.threadPresence.findMany({
        where: {
          threadId: threadId,
          lastSeen: {
            gte: new Date(Date.now() - 5 * 60 * 1000), // Active in last 5 minutes
          },
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
        },
      });

      return presence.map((p: any) => ({
        userId: p.userId,
        userName: p.user.name || p.user.email,
        userImage: p.user.image,
        status: p.status,
        lastSeen: p.lastSeen,
      }));
    } catch (error) {
      console.error('Error getting thread presence:', error);
      return [];
    }
  }

  private getUserColor(userId: string): string {
    // Generate consistent color for user
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A',
      '#98D8C8', '#6C5CE7', '#A8E6CF', '#FFD3B6',
      '#FFAAA5', '#FF8B94', '#A8DADC', '#457B9D',
    ];
    const hash = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  }

  // Thread status change handlers
  private async handleThreadArchive(socket: Socket, data: any, user: SessionUser) {
    console.log(`[Thread Archive] ${user.name} archiving thread ${data.threadId}`);

    try {
      // Get thread collaborators
      const thread = await prisma.aIThread.findUnique({
        where: { id: data.threadId },
        include: {
          collaborators: {
            where: { acceptedAt: { not: null } },
            select: { userId: true }
          }
        }
      });

      if (!thread) return;

      // Send countdown warning to all collaborators
      const warningEvent = {
        type: 'thread:archive-warning',
        threadId: data.threadId,
        threadTitle: data.threadTitle,
        actorId: user.id,
        actorName: user.name,
        countdown: 5,
        canCancel: false
      };

      this.broadcastToThread(data.threadId, 'thread:archive-warning', warningEvent);

      // After countdown, send archived event
      setTimeout(() => {
        const archiveEvent = {
          ...data,
          actorId: user.id,
          actorName: user.name,
          actorEmail: user.email,
          timestamp: new Date()
        };

        // Broadcast to thread members
        this.broadcastToThread(data.threadId, 'thread:archived', archiveEvent);

        // Also send to specific user sockets if they're not in the thread room
        thread.collaborators.forEach(collab => {
          const userSocketIds = activeConnections.get(collab.userId);
          if (userSocketIds && userSocketIds.size > 0) {
            const socketId = Array.from(userSocketIds)[0];
            if (socketId !== socket.id) {
              this.io.to(socketId).emit('thread:archived', archiveEvent);
            }
          }
        });
      }, 5000); // 5 second delay for warning
    } catch (error) {
      console.error('Error handling thread archive:', error);
    }
  }

  private async handleThreadDelete(socket: Socket, data: any, user: SessionUser) {
    console.log(`[Thread Delete] ${user.name} deleting thread ${data.threadId}`);

    try {
      // Get thread collaborators before deletion
      const thread = await prisma.aIThread.findUnique({
        where: { id: data.threadId },
        include: {
          collaborators: {
            where: { acceptedAt: { not: null } },
            select: { userId: true }
          }
        }
      });

      if (!thread) return;

      // Send countdown warning with longer delay for delete
      const warningEvent = {
        type: 'thread:delete-warning',
        threadId: data.threadId,
        threadTitle: data.threadTitle,
        actorId: user.id,
        actorName: user.name,
        countdown: 10,
        canCancel: true
      };

      this.broadcastToThread(data.threadId, 'thread:delete-warning', warningEvent);

      // Store deletion timeout so it can be cancelled
      const timeoutId = setTimeout(() => {
        const deleteEvent = {
          ...data,
          actorId: user.id,
          actorName: user.name,
          actorEmail: user.email,
          timestamp: new Date()
        };

        // Broadcast deletion to all collaborators
        this.broadcastToThread(data.threadId, 'thread:deleted', deleteEvent);

        // Send to specific users
        thread.collaborators.forEach(collab => {
          const userSocketIds = activeConnections.get(collab.userId);
          if (userSocketIds && userSocketIds.size > 0) {
            const socketId = Array.from(userSocketIds)[0];
            this.io.to(socketId).emit('thread:deleted', deleteEvent);
          }
        });

        // Remove all users from thread room
        this.io.in(`thread:${data.threadId}`).socketsLeave(`thread:${data.threadId}`);
      }, 10000); // 10 second delay for delete warning

      // Store timeout for potential cancellation
      this.actionTimeouts.set(`delete:${data.threadId}`, timeoutId);
    } catch (error) {
      console.error('Error handling thread delete:', error);
    }
  }

  private async handleThreadRestore(socket: Socket, data: any, user: SessionUser) {
    console.log(`[Thread Restore] ${user.name} restoring thread ${data.threadId}`);

    try {
      // Get thread collaborators
      const thread = await prisma.aIThread.findUnique({
        where: { id: data.threadId },
        include: {
          collaborators: {
            where: { acceptedAt: { not: null } },
            select: { userId: true }
          }
        }
      });

      if (!thread) return;

      const restoreEvent = {
        ...data,
        actorId: user.id,
        actorName: user.name,
        actorEmail: user.email,
        timestamp: new Date()
      };

      // Notify all collaborators
      thread.collaborators.forEach(collab => {
        const userSocketIds = activeConnections.get(collab.userId);
        if (userSocketIds && userSocketIds.size > 0) {
          const socketId = Array.from(userSocketIds)[0];
          this.io.to(socketId).emit('thread:restored', restoreEvent);
        }
      });
    } catch (error) {
      console.error('Error handling thread restore:', error);
    }
  }

  private async handleCancelAction(socket: Socket, data: { threadId: string; action: string }, user: SessionUser) {
    console.log(`[Cancel Action] ${user.name} cancelling ${data.action} for thread ${data.threadId}`);

    const timeoutKey = `${data.action}:${data.threadId}`;
    const timeoutId = this.actionTimeouts.get(timeoutKey);

    if (timeoutId) {
      clearTimeout(timeoutId);
      this.actionTimeouts.delete(timeoutKey);

      // Notify that action was cancelled
      this.broadcastToThread(data.threadId, 'thread:action-cancelled', {
        threadId: data.threadId,
        action: data.action,
        cancelledBy: user.name
      });
    }
  }

  private actionTimeouts: Map<string, NodeJS.Timeout> = new Map();

  // Handle message delivered status
  private async handleMessageDelivered(socket: Socket, data: { messageId: string; threadId: string }, user: SessionUser) {
    try {
      const isDemoUser = user.id.startsWith('demo-');
      if (isDemoUser) return;

      // Create or update receipt
      await prisma.messageReceipt.upsert({
        where: {
          messageId_userId: {
            messageId: data.messageId,
            userId: user.id
          }
        },
        create: {
          messageId: data.messageId,
          userId: user.id,
          threadId: data.threadId,
          deliveredAt: new Date()
        },
        update: {
          deliveredAt: new Date()
        }
      });

      // Broadcast to thread members
      this.broadcastToThread(data.threadId, 'receipt:delivered', {
        messageId: data.messageId,
        userId: user.id,
        userName: user.name,
        deliveredAt: new Date()
      });
    } catch (error) {
      console.error('Error handling message delivered:', error);
    }
  }

  // Handle message read status
  private async handleMessageRead(socket: Socket, data: { messageId: string; threadId: string }, user: SessionUser) {
    try {
      const isDemoUser = user.id.startsWith('demo-');
      if (isDemoUser) return;

      // Update receipt with read time
      await prisma.messageReceipt.upsert({
        where: {
          messageId_userId: {
            messageId: data.messageId,
            userId: user.id
          }
        },
        create: {
          messageId: data.messageId,
          userId: user.id,
          threadId: data.threadId,
          deliveredAt: new Date(),
          readAt: new Date()
        },
        update: {
          readAt: new Date()
        }
      });

      // Broadcast to thread members
      this.broadcastToThread(data.threadId, 'receipt:read', {
        messageId: data.messageId,
        userId: user.id,
        userName: user.name,
        readAt: new Date()
      });
    } catch (error) {
      console.error('Error handling message read:', error);
    }
  }

  // Fetch receipts for a message
  private async handleFetchReceipts(socket: Socket, data: { messageId: string }, user: SessionUser) {
    try {
      const receipts = await prisma.messageReceipt.findMany({
        where: { messageId: data.messageId },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true
            }
          }
        }
      });

      // Format receipts for client
      const formattedReceipts = receipts.map(receipt => ({
        userId: receipt.user.id,
        userName: receipt.user.name || receipt.user.email || 'Unknown',
        userEmail: receipt.user.email || '',
        userImage: receipt.user.image,
        deliveredAt: receipt.deliveredAt,
        readAt: receipt.readAt
      }));

      socket.emit('receipts:data', {
        messageId: data.messageId,
        receipts: formattedReceipts
      });
    } catch (error) {
      console.error('Error fetching receipts:', error);
      socket.emit('receipts:error', { error: 'Failed to fetch receipts' });
    }
  }

  private broadcastToThread(threadId: string, event: string, data: any) {
    this.io.to(`thread:${threadId}`).emit(event, data);
  }

  public getIO(): SocketIOServer {
    return this.io;
  }

  public getStats() {
    return {
      connections: socketUserMap.size,
      uniqueUsers: activeConnections.size,
      threads: threadPresence.size,
      redis: redisConnected,
      typing: Array.from(typingUsers.values()).reduce((acc, set) => acc + set.size, 0),
    };
  }
}

export default EnhancedSocketServer;