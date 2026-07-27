'use client'

import { useCallback, useState } from 'react'
import { toast } from 'sonner'

interface UserStatus {
    emoji: string
    text: string
    expiresAt: string | null
    isDoNotDisturb: boolean
}

interface UseStatusManagerOptions {
    onStatusCleared?: () => void
}

/**
 * Hook for managing user status (Slack-style presence status)
 * 
 * Handles:
 * - Updating user status (emoji, text, expiry, DND)
 * - Clearing user status
 * - Status persistence via API
 */
export function useStatusManager({ onStatusCleared }: UseStatusManagerOptions = {}) {
    const [isUpdating, setIsUpdating] = useState(false)
    const [currentStatus, setCurrentStatus] = useState<UserStatus | null>(null)

    const updateStatus = useCallback(async (status: UserStatus) => {
        setIsUpdating(true)
        try {
            const response = await fetch('/api/users/status', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    statusEmoji: status.emoji,
                    statusText: status.text,
                    statusExpiresAt: status.expiresAt,
                    isDoNotDisturb: status.isDoNotDisturb
                })
            })

            if (!response.ok) throw new Error('Failed to update status')

            const updatedUser = await response.json()
            setCurrentStatus(status)
            toast.success('Status updated')
            return updatedUser
        } catch (error) {
            console.error('Failed to update status:', error)
            toast.error('Failed to update status')
            throw error
        } finally {
            setIsUpdating(false)
        }
    }, [])

    const clearStatus = useCallback(async () => {
        setIsUpdating(true)
        try {
            const response = await fetch('/api/users/status', {
                method: 'DELETE'
            })

            if (!response.ok) throw new Error('Failed to clear status')

            setCurrentStatus(null)
            toast.success('Status cleared')
            onStatusCleared?.()
        } catch (error) {
            console.error('Failed to clear status:', error)
            toast.error('Failed to clear status')
            throw error
        } finally {
            setIsUpdating(false)
        }
    }, [onStatusCleared])

    const setDoNotDisturb = useCallback(async (enabled: boolean, duration?: number) => {
        const expiresAt = duration
            ? new Date(Date.now() + duration * 60 * 1000).toISOString()
            : null

        return updateStatus({
            emoji: enabled ? '🔕' : '',
            text: enabled ? 'Do Not Disturb' : '',
            expiresAt,
            isDoNotDisturb: enabled
        })
    }, [updateStatus])

    return {
        // State
        currentStatus,
        isUpdating,

        // Actions
        updateStatus,
        clearStatus,
        setDoNotDisturb,
    }
}
