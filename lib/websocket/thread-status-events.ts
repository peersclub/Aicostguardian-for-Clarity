/**
 * Thread Status Change Events
 * Handles real-time notifications for thread archive/delete actions
 */

import { io, Socket } from 'socket.io-client'

export interface ThreadStatusEvent {
  type: 'thread:archived' | 'thread:deleted' | 'thread:restored' | 'thread:access-revoked'
  threadId: string
  threadTitle: string
  actorId: string
  actorName?: string
  actorEmail: string
  timestamp: Date
  metadata?: {
    reason?: string
    messageCount?: number
    collaboratorCount?: number
    isOwner?: boolean
    hasActiveUsers?: boolean
  }
}

export interface ThreadWarningEvent {
  type: 'thread:archive-warning' | 'thread:delete-warning'
  threadId: string
  threadTitle: string
  actorId: string
  actorName?: string
  countdown?: number // seconds until action
  canCancel?: boolean
}

export class ThreadStatusEventManager {
  private socket: Socket | null = null
  private listeners: Map<string, Set<(event: any) => void>> = new Map()

  constructor(socket?: Socket) {
    this.socket = socket || null
    this.setupEventListeners()
  }

  /**
   * Initialize with socket connection
   */
  public initialize(socket: Socket) {
    this.socket = socket
    this.setupEventListeners()
  }

  /**
   * Setup all thread status event listeners
   */
  private setupEventListeners() {
    if (!this.socket) return

    // Thread archived event
    this.socket.on('thread:archived', (event: ThreadStatusEvent) => {
      this.handleThreadArchived(event)
    })

    // Thread deleted event
    this.socket.on('thread:deleted', (event: ThreadStatusEvent) => {
      this.handleThreadDeleted(event)
    })

    // Thread restored event
    this.socket.on('thread:restored', (event: ThreadStatusEvent) => {
      this.handleThreadRestored(event)
    })

    // Access revoked event
    this.socket.on('thread:access-revoked', (event: ThreadStatusEvent) => {
      this.handleAccessRevoked(event)
    })

    // Warning events (pre-action notifications)
    this.socket.on('thread:archive-warning', (event: ThreadWarningEvent) => {
      this.handleArchiveWarning(event)
    })

    this.socket.on('thread:delete-warning', (event: ThreadWarningEvent) => {
      this.handleDeleteWarning(event)
    })
  }

  /**
   * Handle thread archived event
   */
  private handleThreadArchived(event: ThreadStatusEvent) {
    console.log('[ThreadStatus] Thread archived:', event)

    // Emit to local listeners
    this.emit('threadArchived', event)

    // Show notification to user
    if (event.actorId !== this.getCurrentUserId()) {
      this.showNotification({
        title: 'Thread Archived',
        message: `${event.actorName || event.actorEmail} archived "${event.threadTitle}"`,
        type: 'warning',
        action: {
          label: 'View Archives',
          callback: () => window.location.href = '/aioptimise?view=archived'
        }
      })
    }

    // Update UI if on the archived thread
    if (this.isCurrentThread(event.threadId)) {
      this.updateThreadUI('archived', event)
    }
  }

  /**
   * Handle thread deleted event
   */
  private handleThreadDeleted(event: ThreadStatusEvent) {
    console.log('[ThreadStatus] Thread deleted:', event)

    // Emit to local listeners
    this.emit('threadDeleted', event)

    // Show notification to user
    if (event.actorId !== this.getCurrentUserId()) {
      this.showNotification({
        title: 'Thread Deleted',
        message: `${event.actorName || event.actorEmail} permanently deleted "${event.threadTitle}"`,
        type: 'error',
        duration: 10000 // Longer duration for important notification
      })
    }

    // Force redirect if on the deleted thread
    if (this.isCurrentThread(event.threadId)) {
      this.handleDeletedThreadRedirect(event)
    }
  }

  /**
   * Handle thread restored event
   */
  private handleThreadRestored(event: ThreadStatusEvent) {
    console.log('[ThreadStatus] Thread restored:', event)

    // Emit to local listeners
    this.emit('threadRestored', event)

    // Show notification
    if (event.actorId !== this.getCurrentUserId()) {
      this.showNotification({
        title: 'Thread Restored',
        message: `${event.actorName || event.actorEmail} restored "${event.threadTitle}"`,
        type: 'success',
        action: {
          label: 'Open Thread',
          callback: () => window.location.href = `/aioptimise/thread/${event.threadId}`
        }
      })
    }

    // Update UI if on the restored thread
    if (this.isCurrentThread(event.threadId)) {
      this.updateThreadUI('active', event)
    }
  }

  /**
   * Handle access revoked event
   */
  private handleAccessRevoked(event: ThreadStatusEvent) {
    console.log('[ThreadStatus] Access revoked:', event)

    // Emit to local listeners
    this.emit('accessRevoked', event)

    // Show notification
    this.showNotification({
      title: 'Access Revoked',
      message: `Your access to "${event.threadTitle}" has been revoked`,
      type: 'error',
      duration: 10000
    })

    // Update UI if on the thread
    if (this.isCurrentThread(event.threadId)) {
      this.updateThreadUI('no-access', event)
    }
  }

  /**
   * Handle archive warning (countdown before archive)
   */
  private handleArchiveWarning(event: ThreadWarningEvent) {
    console.log('[ThreadStatus] Archive warning:', event)

    if (event.actorId === this.getCurrentUserId()) return

    // Show countdown notification
    this.showCountdownNotification({
      title: 'Thread Being Archived',
      message: `${event.actorName || 'Someone'} is archiving "${event.threadTitle}"`,
      countdown: event.countdown || 5,
      type: 'warning',
      canCancel: event.canCancel || false,
      onCancel: () => this.cancelAction(event.threadId, 'archive')
    })
  }

  /**
   * Handle delete warning (countdown before delete)
   */
  private handleDeleteWarning(event: ThreadWarningEvent) {
    console.log('[ThreadStatus] Delete warning:', event)

    if (event.actorId === this.getCurrentUserId()) return

    // Show countdown notification
    this.showCountdownNotification({
      title: 'Thread Being Deleted!',
      message: `${event.actorName || 'Someone'} is deleting "${event.threadTitle}"`,
      countdown: event.countdown || 10,
      type: 'error',
      canCancel: event.canCancel || false,
      onCancel: () => this.cancelAction(event.threadId, 'delete')
    })

    // Save any unsaved work
    this.saveUnsavedWork(event.threadId)
  }

  /**
   * Send archive thread event
   */
  public sendArchiveThread(threadId: string, threadTitle: string, metadata?: any) {
    if (!this.socket) return

    const event: ThreadStatusEvent = {
      type: 'thread:archived',
      threadId,
      threadTitle,
      actorId: this.getCurrentUserId(),
      actorName: this.getCurrentUserName(),
      actorEmail: this.getCurrentUserEmail(),
      timestamp: new Date(),
      metadata
    }

    this.socket.emit('thread:archive', event)
  }

  /**
   * Send delete thread event
   */
  public sendDeleteThread(threadId: string, threadTitle: string, metadata?: any) {
    if (!this.socket) return

    const event: ThreadStatusEvent = {
      type: 'thread:deleted',
      threadId,
      threadTitle,
      actorId: this.getCurrentUserId(),
      actorName: this.getCurrentUserName(),
      actorEmail: this.getCurrentUserEmail(),
      timestamp: new Date(),
      metadata
    }

    this.socket.emit('thread:delete', event)
  }

  /**
   * Send restore thread event
   */
  public sendRestoreThread(threadId: string, threadTitle: string) {
    if (!this.socket) return

    const event: ThreadStatusEvent = {
      type: 'thread:restored',
      threadId,
      threadTitle,
      actorId: this.getCurrentUserId(),
      actorName: this.getCurrentUserName(),
      actorEmail: this.getCurrentUserEmail(),
      timestamp: new Date()
    }

    this.socket.emit('thread:restore', event)
  }

  /**
   * Subscribe to thread status events
   */
  public on(event: string, callback: (data: any) => void) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set())
    }
    this.listeners.get(event)!.add(callback)

    // Return unsubscribe function
    return () => {
      const callbacks = this.listeners.get(event)
      if (callbacks) {
        callbacks.delete(callback)
      }
    }
  }

  /**
   * Emit event to local listeners
   */
  private emit(event: string, data: any) {
    const callbacks = this.listeners.get(event)
    if (callbacks) {
      callbacks.forEach(callback => callback(data))
    }
  }

  /**
   * Update thread UI based on status
   */
  private updateThreadUI(status: string, event: ThreadStatusEvent) {
    // Dispatch custom event for UI components to handle
    window.dispatchEvent(new CustomEvent('thread-status-changed', {
      detail: { status, event }
    }))
  }

  /**
   * Handle redirect when thread is deleted
   */
  private handleDeletedThreadRedirect(event: ThreadStatusEvent) {
    // Store deletion info in session storage for showing on next page
    sessionStorage.setItem('deletedThread', JSON.stringify({
      id: event.threadId,
      title: event.threadTitle,
      deletedBy: event.actorName || event.actorEmail,
      timestamp: event.timestamp
    }))

    // Redirect to threads list
    setTimeout(() => {
      window.location.href = '/aioptimise'
    }, 2000)
  }

  /**
   * Save any unsaved work before thread deletion
   */
  private saveUnsavedWork(threadId: string) {
    // Get any draft message
    const draftInput = document.querySelector('[data-thread-input]') as HTMLTextAreaElement
    if (draftInput && draftInput.value) {
      const draft = {
        threadId,
        content: draftInput.value,
        timestamp: new Date().toISOString()
      }

      // Save to local storage
      const drafts = JSON.parse(localStorage.getItem('threadDrafts') || '[]')
      drafts.push(draft)
      localStorage.setItem('threadDrafts', JSON.stringify(drafts))

      console.log('[ThreadStatus] Saved draft before deletion:', draft)
    }
  }

  /**
   * Cancel a pending action
   */
  private cancelAction(threadId: string, action: 'archive' | 'delete') {
    if (!this.socket) return

    this.socket.emit('thread:cancel-action', { threadId, action })
  }

  /**
   * Show notification helper
   */
  private showNotification(options: {
    title: string
    message: string
    type: 'info' | 'success' | 'warning' | 'error'
    duration?: number
    action?: { label: string; callback: () => void }
  }) {
    // Use your notification system here
    // For now, using console and custom event
    console.log(`[Notification] ${options.title}: ${options.message}`)

    window.dispatchEvent(new CustomEvent('show-notification', {
      detail: options
    }))
  }

  /**
   * Show countdown notification
   */
  private showCountdownNotification(options: {
    title: string
    message: string
    countdown: number
    type: 'warning' | 'error'
    canCancel: boolean
    onCancel?: () => void
  }) {
    window.dispatchEvent(new CustomEvent('show-countdown-notification', {
      detail: options
    }))
  }

  /**
   * Helper methods to get current user info
   */
  private getCurrentUserId(): string {
    return (window as any).__currentUserId || ''
  }

  private getCurrentUserName(): string {
    return (window as any).__currentUserName || ''
  }

  private getCurrentUserEmail(): string {
    return (window as any).__currentUserEmail || ''
  }

  /**
   * Check if the given thread is currently open
   */
  private isCurrentThread(threadId: string): boolean {
    // Check URL or current thread state
    return window.location.pathname.includes(threadId)
  }

  /**
   * Cleanup
   */
  public destroy() {
    if (this.socket) {
      this.socket.off('thread:archived')
      this.socket.off('thread:deleted')
      this.socket.off('thread:restored')
      this.socket.off('thread:access-revoked')
      this.socket.off('thread:archive-warning')
      this.socket.off('thread:delete-warning')
    }
    this.listeners.clear()
  }
}

// Export singleton instance
export const threadStatusEvents = new ThreadStatusEventManager()