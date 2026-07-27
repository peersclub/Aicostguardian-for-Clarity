/**
 * WebSocket Collaboration Event System
 *
 * Defines all real-time events for thread collaboration
 */

// Event Types
export enum CollaborationEventType {
  // Access Control Events
  ACCESS_REVOKED = 'access_revoked',
  ROLE_CHANGED = 'role_changed',
  THREAD_DELETED = 'thread_deleted',
  THREAD_ARCHIVED = 'thread_archived',

  // Invitation Events
  INVITATION_SENT = 'invitation_sent',
  INVITATION_ACCEPTED = 'invitation_accepted',
  INVITATION_REJECTED = 'invitation_rejected',
  INVITATION_CANCELED = 'invitation_canceled',

  // Presence Events
  USER_JOINED = 'user_joined',
  USER_LEFT = 'user_left',
  USER_TYPING = 'user_typing',
  USER_IDLE = 'user_idle',

  // Content Events
  MESSAGE_SENT = 'message_sent',
  MESSAGE_EDITED = 'message_edited',
  MESSAGE_DELETED = 'message_deleted',
}

// Base Event Interface
export interface CollaborationEvent {
  type: CollaborationEventType
  threadId: string
  timestamp: string
  userId?: string // User who triggered the event
}

// Access Control Events
export interface AccessRevokedEvent extends CollaborationEvent {
  type: CollaborationEventType.ACCESS_REVOKED
  affectedUserId: string
  removedBy: string
  reason?: string
}

export interface RoleChangedEvent extends CollaborationEvent {
  type: CollaborationEventType.ROLE_CHANGED
  affectedUserId: string
  oldRole: string
  newRole: string
  changedBy: string
}

export interface ThreadDeletedEvent extends CollaborationEvent {
  type: CollaborationEventType.THREAD_DELETED
  deletedBy: string
  threadTitle: string
}

export interface ThreadArchivedEvent extends CollaborationEvent {
  type: CollaborationEventType.THREAD_ARCHIVED
  archivedBy: string
  threadTitle: string
}

// Invitation Events
export interface InvitationSentEvent extends CollaborationEvent {
  type: CollaborationEventType.INVITATION_SENT
  inviteeEmail: string
  inviteeName?: string
  role: string
  invitedBy: string
}

export interface InvitationAcceptedEvent extends CollaborationEvent {
  type: CollaborationEventType.INVITATION_ACCEPTED
  acceptedBy: string
  acceptedByName?: string
  role: string
}

export interface InvitationRejectedEvent extends CollaborationEvent {
  type: CollaborationEventType.INVITATION_REJECTED
  rejectedBy: string
  rejectedByName?: string
}

export interface InvitationCanceledEvent extends CollaborationEvent {
  type: CollaborationEventType.INVITATION_CANCELED
  inviteeUserId: string
  canceledBy: string
}

// Presence Events
export interface UserJoinedEvent extends CollaborationEvent {
  type: CollaborationEventType.USER_JOINED
  userName: string
  userEmail: string
  userImage?: string
}

export interface UserLeftEvent extends CollaborationEvent {
  type: CollaborationEventType.USER_LEFT
  userName: string
}

export interface UserTypingEvent extends CollaborationEvent {
  type: CollaborationEventType.USER_TYPING
  userName: string
  isTyping: boolean
}

// Union type of all events
export type AnyCollaborationEvent =
  | AccessRevokedEvent
  | RoleChangedEvent
  | ThreadDeletedEvent
  | ThreadArchivedEvent
  | InvitationSentEvent
  | InvitationAcceptedEvent
  | InvitationRejectedEvent
  | InvitationCanceledEvent
  | UserJoinedEvent
  | UserLeftEvent
  | UserTypingEvent

/**
 * Event Broadcaster Interface
 * Defines how events are sent to clients
 */
export interface EventBroadcaster {
  /**
   * Broadcast event to specific user
   */
  sendToUser(userId: string, event: AnyCollaborationEvent): Promise<void>

  /**
   * Broadcast event to all users in a thread
   */
  sendToThread(threadId: string, event: AnyCollaborationEvent): Promise<void>

  /**
   * Broadcast event to all users in a thread except one
   */
  sendToThreadExcept(threadId: string, exceptUserId: string, event: AnyCollaborationEvent): Promise<void>
}

/**
 * Helper to create typed events
 */
export const createEvent = {
  accessRevoked: (
    threadId: string,
    affectedUserId: string,
    removedBy: string,
    reason?: string
  ): AccessRevokedEvent => ({
    type: CollaborationEventType.ACCESS_REVOKED,
    threadId,
    affectedUserId,
    removedBy,
    reason,
    timestamp: new Date().toISOString(),
  }),

  roleChanged: (
    threadId: string,
    affectedUserId: string,
    oldRole: string,
    newRole: string,
    changedBy: string
  ): RoleChangedEvent => ({
    type: CollaborationEventType.ROLE_CHANGED,
    threadId,
    affectedUserId,
    oldRole,
    newRole,
    changedBy,
    timestamp: new Date().toISOString(),
  }),

  threadDeleted: (
    threadId: string,
    threadTitle: string,
    deletedBy: string
  ): ThreadDeletedEvent => ({
    type: CollaborationEventType.THREAD_DELETED,
    threadId,
    threadTitle,
    deletedBy,
    timestamp: new Date().toISOString(),
  }),

  threadArchived: (
    threadId: string,
    threadTitle: string,
    archivedBy: string
  ): ThreadArchivedEvent => ({
    type: CollaborationEventType.THREAD_ARCHIVED,
    threadId,
    threadTitle,
    archivedBy,
    timestamp: new Date().toISOString(),
  }),

  invitationSent: (
    threadId: string,
    inviteeEmail: string,
    role: string,
    invitedBy: string,
    inviteeName?: string
  ): InvitationSentEvent => ({
    type: CollaborationEventType.INVITATION_SENT,
    threadId,
    inviteeEmail,
    inviteeName,
    role,
    invitedBy,
    timestamp: new Date().toISOString(),
  }),

  invitationAccepted: (
    threadId: string,
    acceptedBy: string,
    role: string,
    acceptedByName?: string
  ): InvitationAcceptedEvent => ({
    type: CollaborationEventType.INVITATION_ACCEPTED,
    threadId,
    acceptedBy,
    acceptedByName,
    role,
    timestamp: new Date().toISOString(),
  }),

  invitationRejected: (
    threadId: string,
    rejectedBy: string,
    rejectedByName?: string
  ): InvitationRejectedEvent => ({
    type: CollaborationEventType.INVITATION_REJECTED,
    threadId,
    rejectedBy,
    rejectedByName,
    timestamp: new Date().toISOString(),
  }),

  invitationCanceled: (
    threadId: string,
    inviteeUserId: string,
    canceledBy: string
  ): InvitationCanceledEvent => ({
    type: CollaborationEventType.INVITATION_CANCELED,
    threadId,
    inviteeUserId,
    canceledBy,
    timestamp: new Date().toISOString(),
  }),
}
