/**
 * Event Broadcaster for Collaboration Events
 *
 * Real-time broadcasting using Pusher (primary) and Socket.IO (dev fallback)
 */

import type { AnyCollaborationEvent, EventBroadcaster } from './collaboration-events'
import type { SocketServer } from '@/server/socket-server'
import { getPusherServer, PUSHER_CHANNELS } from '@/lib/pusher-config'

/**
 * Get the global Socket.IO server instance
 */
function getSocketServer(): SocketServer | null {
  if (typeof global === 'undefined') return null
  return (global as any).socketServer || null
}

/**
 * Hybrid Event Broadcaster (Pusher + Socket.IO)
 */
export class CollaborationEventBroadcaster implements EventBroadcaster {
  /**
   * Send event to specific user (all their connections)
   */
  async sendToUser(userId: string, event: AnyCollaborationEvent): Promise<void> {
    // 1. Try Pusher first (Production & Dev)
    const pusher = getPusherServer()
    if (pusher) {
      try {
        const channel = PUSHER_CHANNELS.user(userId)
        await pusher.trigger(channel, event.type, event)
        console.log(`[Event] Pusher sent to user ${userId}: ${event.type}`)
        return
      } catch (error) {
        console.error('[Event] Pusher failed:', error)
      }
    }

    // 2. Fallback to Socket.IO (Dev only usually)
    const socketServer = getSocketServer()
    if (socketServer) {
      const io = socketServer.getIO()
      const sockets = await io.fetchSockets()
      let delivered = 0

      for (const socket of sockets) {
        const socketUser = (socket as any).user
        if (socketUser?.id === userId) {
          socket.emit(event.type, event)
          delivered++
        }
      }
      console.log(`[Event] Socket.IO sent to user ${userId}: ${event.type} (${delivered} connections)`)
    } else {
      console.warn('[Event] No real-time transport available for:', event.type)
    }
  }

  /**
   * Send event to all collaborators in a thread room
   */
  async sendToThread(threadId: string, event: AnyCollaborationEvent): Promise<void> {
    // 1. Try Pusher first
    const pusher = getPusherServer()
    if (pusher) {
      try {
        const channel = PUSHER_CHANNELS.thread(threadId)
        await pusher.trigger(channel, event.type, event)
        console.log(`[Event] Pusher broadcast to thread ${threadId}: ${event.type}`)
        return
      } catch (error) {
        console.error('[Event] Pusher failed:', error)
      }
    }

    // 2. Fallback to Socket.IO
    const socketServer = getSocketServer()
    if (socketServer) {
      const io = socketServer.getIO()
      io.to(`thread:${threadId}`).emit(event.type, event)
      console.log(`[Event] Socket.IO broadcast to thread ${threadId}:`, event.type)
    }
  }

  /**
   * Send event to all thread collaborators except one
   * Note: Pusher doesn't support "except" natively easily without socket_id,
   * so we just broadcast to everyone and let client filter if needed,
   * OR we rely on client-side filtering.
   */
  async sendToThreadExcept(
    threadId: string,
    exceptUserId: string,
    event: AnyCollaborationEvent
  ): Promise<void> {
    // For Pusher, we usually just broadcast to the channel.
    // The client receiving the event should check if "userId" matches their own ID and ignore if needed.
    // However, we can't easily exclude at the server level without the sender's socket_id.
    // Since this is a server-side broadcast (e.g. from API route), we don't have a socket_id.
    // So we broadcast to all.
    await this.sendToThread(threadId, event)
  }

  /**
   * Broadcast to multiple users
   */
  async sendToUsers(userIds: string[], event: AnyCollaborationEvent): Promise<void> {
    await Promise.all(userIds.map(userId => this.sendToUser(userId, event)))
  }
}

// Export singleton instance
export const eventBroadcaster = new CollaborationEventBroadcaster()
