'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRealtimeService } from './useRealtimeService'
import { PUSHER_CHANNELS } from '@/lib/pusher-config'
import type { PresenceChannel } from 'pusher-js'

export interface PresenceUser {
  userId: string
  userName: string
  userImage?: string
  status: 'active' | 'idle' | 'typing'
  lastSeen: Date
  color: string
}

interface UseThreadPresenceOptions {
  threadId: string
  onUserJoined?: (user: PresenceUser) => void
  onUserLeft?: (userId: string) => void
  onError?: (error: Error) => void
}

/**
 * Hook for real-time presence tracking in a thread using Pusher
 */
export function useThreadPresence({
  threadId,
  onUserJoined,
  onUserLeft,
  onError,
}: UseThreadPresenceOptions) {
  const { data: session } = useSession()
  const { isConnected, pusher } = useRealtimeService({ threadId })
  const [onlineUsers, setOnlineUsers] = useState<PresenceUser[]>([])

  // Helper to map Pusher member to PresenceUser
  const mapMemberToUser = useCallback((member: any): PresenceUser => {
    const info = member.info || {}
    return {
      userId: member.id,
      userName: info.name || info.email || 'Unknown',
      userImage: info.image,
      status: 'active', // Default status
      lastSeen: new Date(),
      color: info.color || '#888888',
    }
  }, [])

  useEffect(() => {
    // Validate threadId is present and appears to be a valid UUID/ID (minimum length check)
    if (!pusher || !threadId || threadId.length < 10 || !session) return

    const channelName = PUSHER_CHANNELS.threadPresence(threadId)
    const channel = pusher.subscribe(channelName) as PresenceChannel

    // Handle subscription success (initial member list)
    channel.bind('pusher:subscription_succeeded', (members: any) => {
      console.log('[Presence] Subscribed! Members:', members.count)
      const users: PresenceUser[] = []
      members.each((member: any) => {
        // Skip self if needed, or include self. Usually we include everyone.
        users.push(mapMemberToUser(member))
      })
      setOnlineUsers(users)
    })

    // Handle subscription error
    channel.bind('pusher:subscription_error', (status: any) => {
      console.error('[Presence] Subscription error:', status)
      if (onError) onError(new Error(`Subscription failed: ${JSON.stringify(status)}`))
    })

    // Handle member added
    channel.bind('pusher:member_added', (member: any) => {
      console.log('[Presence] Member joined:', member.info?.name)
      const user = mapMemberToUser(member)
      setOnlineUsers(prev => {
        if (prev.some(u => u.userId === user.userId)) return prev
        return [...prev, user]
      })
      onUserJoined?.(user)
    })

    // Handle member removed
    channel.bind('pusher:member_removed', (member: any) => {
      console.log('[Presence] Member left:', member.info?.name)
      setOnlineUsers(prev => prev.filter(u => u.userId !== member.id))
      onUserLeft?.(member.id)
    })

    // Handle custom status updates (client event)
    channel.bind('client-presence-update', (data: { userId: string; status: string }) => {
      setOnlineUsers(prev =>
        prev.map(user =>
          user.userId === data.userId
            ? { ...user, status: data.status as any }
            : user
        )
      )
    })

    return () => {
      channel.unbind_all()
      pusher.unsubscribe(channelName)
    }
  }, [pusher, threadId, session, mapMemberToUser, onUserJoined, onUserLeft])

  const updatePresence = useCallback((status: 'active' | 'idle' | 'typing') => {
    if (!pusher || !threadId) return
    const channelName = PUSHER_CHANNELS.threadPresence(threadId)
    const channel = pusher.channel(channelName)

    if (channel) {
      channel.trigger('client-presence-update', {
        userId: (session?.user as any)?.id,
        status,
      })
    }
  }, [pusher, threadId, session])

  // Stub methods for compatibility with old interface
  const joinThread = useCallback(() => { }, [])
  const leaveThread = useCallback(() => { }, [])

  return {
    isConnected,
    onlineUsers,
    redisEnabled: true, // Pusher is always "redis-enabled" in terms of scalability
    joinThread,
    leaveThread,
    updatePresence,
  }
}
