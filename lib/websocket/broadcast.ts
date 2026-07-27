import { CollaborationEvent, CollaborationEventType, createEvent } from './collaboration-events'
import type { SocketServer } from '@/server/socket-server'

/**
 * Broadcast real-time collaboration events from API routes
 *
 * Usage in API routes:
 * ```typescript
 * import { broadcastCollaborationEvent } from '@/lib/websocket/broadcast'
 *
 * // After removing a collaborator
 * await broadcastCollaborationEvent({
 *   type: 'access_revoked',
 *   threadId: 'thread-123',
 *   affectedUserId: 'user-456',
 *   removedBy: session.user.id,
 *   timestamp: new Date().toISOString(),
 * })
 * ```
 */

/**
 * Get the global Socket.IO server instance
 */
function getSocketServer(): SocketServer | null {
  if (typeof global === 'undefined') return null
  return (global as any).socketServer || null
}

/**
 * Broadcast an event to all users in a thread
 */
export async function broadcastToThread(
  threadId: string,
  event: string,
  data: any
): Promise<void> {
  const socketServer = getSocketServer()
  if (!socketServer) {
    console.warn('[Broadcast] Socket server not available')
    return
  }

  const io = socketServer.getIO()
  io.to(`thread:${threadId}`).emit(event, data)
}

/**
 * Broadcast an event to a specific user (all their connections)
 */
export async function broadcastToUser(
  userId: string,
  event: string,
  data: any
): Promise<void> {
  const socketServer = getSocketServer()
  if (!socketServer) {
    console.warn('[Broadcast] Socket server not available')
    return
  }

  const io = socketServer.getIO()

  // Find all sockets for this user
  const sockets = await io.fetchSockets()
  sockets.forEach(socket => {
    const socketUser = (socket as any).user
    if (socketUser?.id === userId) {
      socket.emit(event, data)
    }
  })
}

/**
 * Broadcast collaboration event (access control, invitations, etc.)
 */
export async function broadcastCollaborationEvent(
  event: CollaborationEvent
): Promise<void> {
  const { type, threadId } = event

  switch (type) {
    case CollaborationEventType.ACCESS_REVOKED:
      // Notify the affected user specifically
      await broadcastToUser((event as any).affectedUserId, 'access_revoked', event)
      // Also notify all other users in the thread
      await broadcastToThread(threadId, 'collaborator_removed', event)
      break

    case CollaborationEventType.ROLE_CHANGED:
      // Notify the affected user specifically
      await broadcastToUser((event as any).affectedUserId, 'role_changed', event)
      // Also notify all other users in the thread
      await broadcastToThread(threadId, 'collaborator_role_changed', event)
      break

    case CollaborationEventType.THREAD_DELETED:
      // Notify everyone in the thread
      await broadcastToThread(threadId, 'thread_deleted', event)
      break

    case CollaborationEventType.THREAD_ARCHIVED:
      // Notify everyone in the thread
      await broadcastToThread(threadId, 'thread_archived', event)
      break

    case CollaborationEventType.INVITATION_SENT:
      // Notify the thread about new invitation
      await broadcastToThread(threadId, 'invitation_sent', event)
      break

    case CollaborationEventType.INVITATION_ACCEPTED:
      // Notify everyone that a new collaborator joined
      await broadcastToThread(threadId, 'invitation_accepted', event)
      break

    case CollaborationEventType.INVITATION_REJECTED:
      // Notify thread owner about rejection
      await broadcastToThread(threadId, 'invitation_rejected', event)
      break

    case CollaborationEventType.INVITATION_CANCELED:
      // Notify the invitee that invitation was canceled
      await broadcastToUser((event as any).inviteeUserId, 'invitation_canceled', event)
      break

    default:
      console.warn(`[Broadcast] Unknown event type: ${type}`)
  }
}

/**
 * Notify user about access revocation
 */
export async function notifyAccessRevoked(params: {
  threadId: string
  userId: string
  threadTitle: string
  removedBy: string
}): Promise<void> {
  await broadcastCollaborationEvent(
    createEvent.accessRevoked(
      params.threadId,
      params.userId,
      params.removedBy
    )
  )
}

/**
 * Notify user about role change
 */
export async function notifyRoleChanged(params: {
  threadId: string
  userId: string
  oldRole: string
  newRole: string
  changedBy: string
}): Promise<void> {
  await broadcastCollaborationEvent(
    createEvent.roleChanged(
      params.threadId,
      params.userId,
      params.oldRole,
      params.newRole,
      params.changedBy
    )
  )
}

/**
 * Notify thread deletion
 */
export async function notifyThreadDeleted(params: {
  threadId: string
  threadTitle: string
  deletedBy: string
}): Promise<void> {
  await broadcastCollaborationEvent(
    createEvent.threadDeleted(
      params.threadId,
      params.threadTitle,
      params.deletedBy
    )
  )
}

/**
 * Notify invitation acceptance
 */
export async function notifyInvitationAccepted(params: {
  threadId: string
  userId: string
  userName: string
  role: string
}): Promise<void> {
  await broadcastCollaborationEvent(
    createEvent.invitationAccepted(
      params.threadId,
      params.userId,
      params.role,
      params.userName
    )
  )
}
