'use client'

import { useState, useCallback } from 'react'
import { toast } from 'sonner'

interface Huddle {
    id: string
    title?: string
    threadId: string
    participants: any[]
    createdAt: string
    status: 'active' | 'ended'
}

interface UseHuddleManagerOptions {
    currentThreadId?: string
    userId: string
}

/**
 * Hook for managing huddles (audio/video calls within threads)
 * 
 * Handles:
 * - Creating new huddles
 * - Joining existing huddles
 * - Leaving huddles
 * - Managing active huddle state
 */
export function useHuddleManager({ currentThreadId, userId }: UseHuddleManagerOptions) {
    const [activeHuddles, setActiveHuddles] = useState<Huddle[]>([])
    const [currentHuddle, setCurrentHuddle] = useState<Huddle | null>(null)
    const [isJoining, setIsJoining] = useState(false)

    const createHuddle = useCallback(async (huddleData: any) => {
        if (!currentThreadId) {
            toast.error('No thread selected')
            return null
        }

        try {
            const response = await fetch('/api/aioptimise/huddles', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...huddleData,
                    threadId: currentThreadId
                }),
            })

            if (response.ok) {
                const newHuddle = await response.json()
                setActiveHuddles(prev => [...prev, newHuddle])
                toast.success('Huddle created successfully!')
                return newHuddle
            } else {
                throw new Error('Failed to create huddle')
            }
        } catch (error) {
            console.error('Error creating huddle:', error)
            toast.error('Failed to create huddle')
            throw error
        }
    }, [currentThreadId])

    const joinHuddle = useCallback(async (huddleId: string) => {
        setIsJoining(true)
        try {
            const response = await fetch(`/api/aioptimise/huddles/${huddleId}/join`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId }),
            })

            if (response.ok) {
                const huddle = activeHuddles.find(h => h.id === huddleId)
                if (huddle) {
                    setCurrentHuddle(huddle)
                }
                toast.success('Joined huddle successfully!')
                // Here you could integrate with WebRTC or a service like Daily.co
            } else {
                throw new Error('Failed to join huddle')
            }
        } catch (error) {
            console.error('Error joining huddle:', error)
            toast.error('Failed to join huddle')
        } finally {
            setIsJoining(false)
        }
    }, [userId, activeHuddles])

    const leaveHuddle = useCallback(async () => {
        if (!currentHuddle) return

        try {
            const response = await fetch(`/api/aioptimise/huddles/${currentHuddle.id}/leave`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId }),
            })

            if (response.ok) {
                setCurrentHuddle(null)
                toast.success('Left huddle')
            }
        } catch (error) {
            console.error('Error leaving huddle:', error)
            toast.error('Failed to leave huddle')
        }
    }, [currentHuddle, userId])

    const endHuddle = useCallback(async (huddleId: string) => {
        try {
            const response = await fetch(`/api/aioptimise/huddles/${huddleId}`, {
                method: 'DELETE',
            })

            if (response.ok) {
                setActiveHuddles(prev => prev.filter(h => h.id !== huddleId))
                if (currentHuddle?.id === huddleId) {
                    setCurrentHuddle(null)
                }
                toast.success('Huddle ended')
            }
        } catch (error) {
            console.error('Error ending huddle:', error)
            toast.error('Failed to end huddle')
        }
    }, [currentHuddle])

    return {
        // State
        activeHuddles,
        currentHuddle,
        isJoining,
        isInHuddle: !!currentHuddle,

        // Actions
        createHuddle,
        joinHuddle,
        leaveHuddle,
        endHuddle,
        setActiveHuddles,
    }
}
