'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { getPusherClient, PUSHER_CHANNELS } from '@/lib/pusher-config'
import type { Channel, PresenceChannel } from 'pusher-js'

type EventHandler = (data: any) => void

interface UseRealtimeServiceOptions {
    threadId?: string | null
    enabled?: boolean
}

export function useRealtimeService({ threadId, enabled = true }: UseRealtimeServiceOptions = {}) {
    const { data: session } = useSession()
    const [isConnected, setIsConnected] = useState(false)
    const [connectionError, setConnectionError] = useState<string | null>(null)

    // Keep track of channels and bindings
    const channelsRef = useRef<Map<string, Channel>>(new Map())
    const bindingsRef = useRef<Map<string, Map<string, EventHandler[]>>>(new Map())

    // Debounce refs to prevent rapid state changes causing UI flicker
    const disconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)

    useEffect(() => {
        if (!enabled || !session?.user || typeof window === 'undefined') return

        const pusher = getPusherClient()
        if (!pusher) {
            console.error('[Realtime] Pusher client not initialized - check env vars')
            setConnectionError('Configuration missing')
            return
        }

        // Connection handling - debounced to prevent flicker
        const handleConnected = () => {
            // Cancel any pending disconnect state change
            if (disconnectTimeoutRef.current) {
                clearTimeout(disconnectTimeoutRef.current)
                disconnectTimeoutRef.current = null
            }
            console.log('[Realtime] Connected')
            setIsConnected(true)
            setConnectionError(null)
        }

        const handleDisconnected = () => {
            // Debounce disconnect state - wait 1 second before showing disconnected
            // This prevents flickering during brief connection hiccups
            if (disconnectTimeoutRef.current) {
                clearTimeout(disconnectTimeoutRef.current)
            }
            disconnectTimeoutRef.current = setTimeout(() => {
                console.log('[Realtime] Disconnected (debounced)')
                setIsConnected(false)
                disconnectTimeoutRef.current = null
            }, 1000)
        }

        const handleError = (err: any) => {
            console.error('[Realtime] Connection error:', err)
            let errorMessage = 'Connection failed'
            if (err?.error?.data?.message) {
                errorMessage = err.error.data.message
            } else if (err?.message) {
                errorMessage = err.message
            } else if (typeof err === 'object') {
                try {
                    errorMessage = JSON.stringify(err)
                } catch (e) {
                    errorMessage = 'Unknown connection error'
                }
            }
            setConnectionError(errorMessage)
            // Also debounce error-induced disconnect
            if (disconnectTimeoutRef.current) {
                clearTimeout(disconnectTimeoutRef.current)
            }
            disconnectTimeoutRef.current = setTimeout(() => {
                setIsConnected(false)
                disconnectTimeoutRef.current = null
            }, 1000)
        }

        pusher.connection.bind('connected', handleConnected)
        pusher.connection.bind('disconnected', handleDisconnected)
        pusher.connection.bind('error', handleError)
        pusher.connection.bind('failed', handleError)
        pusher.connection.bind('unavailable', handleError)

        // Initial state
        if (pusher.connection.state === 'connected') {
            setIsConnected(true)
        }

        // Subscribe to User Channel (for private notifications)
        const userId = (session.user as any).id
        if (userId) {
            const userChannelName = PUSHER_CHANNELS.user(userId)
            if (!channelsRef.current.has(userChannelName)) {
                console.log('[Realtime] Subscribing to user channel:', userChannelName)
                const channel = pusher.subscribe(userChannelName)

                // Handle subscription errors for this specific channel
                channel.bind('pusher:subscription_error', (status: any) => {
                    console.error('[Realtime] User channel subscription error:', status)
                    setConnectionError(`User channel auth failed: ${JSON.stringify(status)}`)
                })

                channelsRef.current.set(userChannelName, channel)
            }
        }

        // Subscribe to Thread Channel (if valid threadId provided)
        // threadId must be non-empty and have a minimum length to be valid
        if (threadId && threadId.length >= 10) {
            const threadChannelName = PUSHER_CHANNELS.thread(threadId)
            if (!channelsRef.current.has(threadChannelName)) {
                console.log('[Realtime] Subscribing to thread channel:', threadChannelName)
                const channel = pusher.subscribe(threadChannelName)

                // Handle subscription errors for this specific channel
                channel.bind('pusher:subscription_error', (status: any) => {
                    console.error('[Realtime] Thread channel subscription error:', status)
                    setConnectionError(`Thread channel auth failed: ${JSON.stringify(status)}`)
                })

                channelsRef.current.set(threadChannelName, channel)
            }
        } else if (threadId) {
            console.warn('[Realtime] Invalid threadId provided, skipping thread channel subscription:', threadId)
        }

        return () => {
            // Cleanup debounce timeout
            if (disconnectTimeoutRef.current) {
                clearTimeout(disconnectTimeoutRef.current)
                disconnectTimeoutRef.current = null
            }

            pusher.connection.unbind('connected', handleConnected)
            pusher.connection.unbind('disconnected', handleDisconnected)
            pusher.connection.unbind('error', handleError)
            pusher.connection.unbind('failed', handleError)
            pusher.connection.unbind('unavailable', handleError)

            // Cleanup channels on unmount or id change
            // Note: We might want to keep the connection open, but unsubscribe from specific channels
            if (threadId) {
                const threadChannelName = PUSHER_CHANNELS.thread(threadId)
                pusher.unsubscribe(threadChannelName)
                channelsRef.current.delete(threadChannelName)
            }

            // We generally keep the user channel open unless the component unmounts completely
            // But for this hook, let's be safe and cleanup if we're the ones who subscribed
        }
    }, [session, threadId, enabled])

    /**
     * Bind to an event on a specific channel type
     */
    const bind = useCallback((
        channelType: 'user' | 'thread' | 'presence',
        eventName: string,
        handler: EventHandler
    ) => {
        const pusher = getPusherClient()
        if (!pusher || !session?.user) return

        let channelName = ''
        if (channelType === 'user') {
            channelName = PUSHER_CHANNELS.user((session.user as any).id)
        } else if (channelType === 'thread' && threadId) {
            channelName = PUSHER_CHANNELS.thread(threadId)
        } else if (channelType === 'presence' && threadId) {
            channelName = PUSHER_CHANNELS.threadPresence(threadId)
        }

        if (!channelName) return

        // Ensure we're subscribed
        let channel = channelsRef.current.get(channelName)
        if (!channel) {
            channel = pusher.subscribe(channelName)
            channelsRef.current.set(channelName, channel)
        }

        console.log(`[Realtime] Binding to ${eventName} on ${channelName}`)
        channel.bind(eventName, handler)

        // Store binding for cleanup if needed (though usually we rely on unbind)
    }, [session, threadId])

    /**
     * Unbind an event
     */
    const unbind = useCallback((
        channelType: 'user' | 'thread' | 'presence',
        eventName: string,
        handler: EventHandler
    ) => {
        let channelName = ''
        if (channelType === 'user' && session?.user) {
            channelName = PUSHER_CHANNELS.user((session.user as any).id)
        } else if (channelType === 'thread' && threadId) {
            channelName = PUSHER_CHANNELS.thread(threadId)
        } else if (channelType === 'presence' && threadId) {
            channelName = PUSHER_CHANNELS.threadPresence(threadId)
        }

        if (!channelName) return

        const channel = channelsRef.current.get(channelName)
        if (channel) {
            channel.unbind(eventName, handler)
        }
    }, [session, threadId])

    return {
        isConnected,
        connectionError,
        bind,
        unbind,
        pusher: getPusherClient()
    }
}
