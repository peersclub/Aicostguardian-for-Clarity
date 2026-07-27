'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { getPusherClient, PUSHER_CHANNELS, PUSHER_EVENTS } from '@/lib/pusher-config'
import type { PresenceChannel } from 'pusher-js'

interface TypingUser {
  userId: string
  userName: string
  isTyping: boolean
}

interface UseThreadTypingOptions {
  threadId: string
  debounceMs?: number
}

/**
 * Pusher-based typing indicators for production
 * Uses presence channels to track who's typing in real-time
 */
export function usePusherTyping({
  threadId,
  debounceMs = 300,
}: UseThreadTypingOptions) {
  const { data: session } = useSession()
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const channelRef = useRef<PresenceChannel | null>(null)
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const isTypingRef = useRef(false)
  const isSubscribedRef = useRef(false) // Track if subscription succeeded

  useEffect(() => {
    // Only run on client side
    if (typeof window === 'undefined') {
      return
    }

    // Skip if Pusher is not configured
    if (!process.env.NEXT_PUBLIC_PUSHER_KEY) {
      setIsConnected(false)
      return
    }

    // Check for valid session and threadId (must be minimum length to be valid)
    if (!session || !threadId || threadId.length < 10) return

    const pusher = getPusherClient()
    if (!pusher) {
      console.warn('[Typing] Pusher client not initialized')
      return
    }

    // Use presence channel for typing indicators
    const channelName = PUSHER_CHANNELS.threadPresence(threadId)

    // Check if channel already exists (subscribed by useThreadPresence)
    let channel = pusher.channel(channelName) as PresenceChannel | undefined
    let channelAlreadySubscribed = false

    if (!channel) {
      // If not subscribed yet, subscribe now
      console.log('[Typing] Subscribing to new channel:', channelName)
      channel = pusher.subscribe(channelName) as PresenceChannel
    } else {
      console.log('[Typing] Reusing existing channel:', channelName)
      // Check if already subscribed - presence channels have 'subscribed' property
      // or we can check if members are available (indicates successful subscription)
      if ((channel as any).subscribed || (channel as any).members?.count > 0) {
        console.log('[Typing] Channel already subscribed, marking as ready')
        isSubscribedRef.current = true
        channelAlreadySubscribed = true
      }
    }
    channelRef.current = channel

    // Set initial connection state based on current Pusher state
    if (pusher.connection.state === 'connected') {
      setIsConnected(true)
    }
    console.log('[Typing] Pusher connection state:', pusher.connection.state)

    // Connection handlers
    const handleConnected = () => {
      console.log('[Typing] ✅ Pusher connected successfully!')
      setIsConnected(true)
    }

    const handleDisconnected = () => {
      console.log('[Typing] ❌ Pusher disconnected')
      setIsConnected(false)
    }

    pusher.connection.bind('connected', handleConnected)
    pusher.connection.bind('disconnected', handleDisconnected)

    // Typing event handlers
    const handleTypingStart = (data: { userId: string; userName: string }) => {
      const currentUserId = (session.user as any)?.id
      if (data.userId === currentUserId) return

      console.log('[Typing] User started typing:', data.userName)

      setTypingUsers(prev => {
        const exists = prev.find(u => u.userId === data.userId)
        if (exists) {
          return prev.map(u =>
            u.userId === data.userId ? { ...u, isTyping: true } : u
          )
        }
        return [...prev, {
          userId: data.userId,
          userName: data.userName,
          isTyping: true,
        }]
      })

      // Auto-remove after 5 seconds if no stop event
      setTimeout(() => {
        setTypingUsers(prev => prev.filter(u => u.userId !== data.userId))
      }, 5000)
    }

    const handleTypingStop = (data: { userId: string }) => {
      console.log('[Typing] User stopped typing:', data.userId)
      setTypingUsers(prev => prev.filter(u => u.userId !== data.userId))
    }

    // Presence channel event handlers
    const handleSubscriptionSucceeded = () => {
      console.log('[Typing] ✅ Subscribed to presence channel - ready for typing events')
      isSubscribedRef.current = true
    }

    const handleSubscriptionError = (status: any) => {
      console.error('[Typing] ❌ Subscription failed:', status)
      isSubscribedRef.current = false
    }

    const handleMemberAdded = (member: any) => {
      console.log('[Typing] Member joined:', member.info?.name)
    }

    const handleMemberRemoved = (member: any) => {
      console.log('[Typing] Member left:', member.info?.name)
      // Remove from typing users if they disconnect
      setTypingUsers(prev => prev.filter(u => u.userId !== member.id))
    }

    // Bind all handlers
    channel.bind('client-typing-start', handleTypingStart)
    channel.bind('client-typing-stop', handleTypingStop)
    channel.bind('pusher:subscription_succeeded', handleSubscriptionSucceeded)
    channel.bind('pusher:subscription_error', handleSubscriptionError)
    channel.bind('pusher:member_added', handleMemberAdded)
    channel.bind('pusher:member_removed', handleMemberRemoved)

    // Track if we created the subscription (for cleanup)
    const weCreatedSubscription = !pusher.channel(channelName)

    return () => {
      isSubscribedRef.current = false

      // Unbind our specific handlers only (not unbind_all which affects other hooks)
      channel?.unbind('client-typing-start', handleTypingStart)
      channel?.unbind('client-typing-stop', handleTypingStop)
      channel?.unbind('pusher:subscription_succeeded', handleSubscriptionSucceeded)
      channel?.unbind('pusher:subscription_error', handleSubscriptionError)
      channel?.unbind('pusher:member_added', handleMemberAdded)
      channel?.unbind('pusher:member_removed', handleMemberRemoved)

      pusher.connection.unbind('connected', handleConnected)
      pusher.connection.unbind('disconnected', handleDisconnected)

      // Only unsubscribe if we were the ones who created the subscription
      // (don't disrupt useThreadPresence if it subscribed first)
      if (weCreatedSubscription) {
        pusher.unsubscribe(channelName)
      }

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current)
      }
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current)
      }
    }
  }, [session, threadId])

  const stopTyping = useCallback(() => {
    const channel = channelRef.current
    // Only trigger if subscribed to prevent errors
    if (!channel || !session || !isSubscribedRef.current) return

    if (isTypingRef.current) {
      console.log('[Typing] Broadcasting stop typing')

      channel.trigger('client-typing-stop', {
        userId: (session.user as any)?.id,
      })

      isTypingRef.current = false
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
      typingTimeoutRef.current = null
    }
  }, [session])

  const startTyping = useCallback(() => {
    const channel = channelRef.current
    // Only trigger if subscribed to prevent errors
    if (!channel || !session || !isSubscribedRef.current) {
      console.log('[Typing] Skipping - not subscribed yet')
      return
    }

    // If not currently marked as typing, send the start event immediately
    if (!isTypingRef.current) {
      const typingData = {
        userId: (session.user as any)?.id,
        userName: session.user?.name || session.user?.email || 'User',
      }
      console.log('[Typing] 📤 Broadcasting start typing:', typingData)
      channel.trigger('client-typing-start', typingData)
      isTypingRef.current = true
    }

    // Always reset the auto-stop timer
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }

    // Auto-stop after 3 seconds of inactivity (reduced from 5s for better responsiveness)
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping()
    }, 3000)
  }, [session, stopTyping])

  // Get formatted typing text
  const typingText = useCallback(() => {
    if (typingUsers.length === 0) return null

    const names = typingUsers.map(u => u.userName)

    if (names.length === 1) {
      return `${names[0]} is typing...`
    } else if (names.length === 2) {
      return `${names[0]} and ${names[1]} are typing...`
    } else {
      return `${names[0]} and ${names.length - 1} others are typing...`
    }
  }, [typingUsers])

  return {
    isConnected,
    typingUsers,
    typingText: typingText(),
    startTyping,
    stopTyping,
  }
}