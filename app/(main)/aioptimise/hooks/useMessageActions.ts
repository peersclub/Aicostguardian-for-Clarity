'use client'

import { useCallback, useRef } from 'react'
import { toast } from 'sonner'
import { format } from 'date-fns'
import type { Message } from '../types'

interface UseMessageActionsOptions {
    currentThreadId?: string
    localMessages: Message[]
    setLocalMessages: React.Dispatch<React.SetStateAction<Message[]>>
    refetchMessages: () => void
    setInput: (input: string) => void
    editingMessageId: string | null
    setEditingMessageId: (id: string | null) => void
    textareaRef?: React.RefObject<HTMLTextAreaElement>
    openReminderDialog: () => void
    setSelectedMessageForReminder: (id: string | null) => void
}

/**
 * Hook to encapsulate message action handlers
 * 
 * This reduces boilerplate in client-enhanced.tsx by providing
 * a single hook with all message-related actions.
 */
export function useMessageActions({
    currentThreadId,
    localMessages,
    setLocalMessages,
    refetchMessages,
    setInput,
    editingMessageId,
    setEditingMessageId,
    textareaRef,
    openReminderDialog,
    setSelectedMessageForReminder,
}: UseMessageActionsOptions) {

    // Start editing a message
    const handleEditMessage = useCallback((message: Message) => {
        setInput(message.content)
        setEditingMessageId(message.id)
        if (textareaRef?.current) {
            textareaRef.current.focus()
        }
    }, [setInput, setEditingMessageId, textareaRef])

    // Cancel editing
    const handleCancelEdit = useCallback(() => {
        setInput('')
        setEditingMessageId(null)
    }, [setInput, setEditingMessageId])

    // Update an edited message
    const handleUpdateMessage = useCallback(async (text: string) => {
        if (!editingMessageId) return

        // Optimistic update
        setLocalMessages(prev => prev.map(m =>
            m.id === editingMessageId
                ? { ...m, content: text }
                : m
        ))

        const messageId = editingMessageId
        setInput('')
        setEditingMessageId(null)

        try {
            const response = await fetch(`/api/aioptimise/messages/${messageId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: text })
            })

            if (!response.ok) {
                throw new Error('Failed to update message')
            }

            toast.success('Message updated')
        } catch (error) {
            console.error('Error updating message:', error)
            toast.error('Failed to update message')
            refetchMessages()
        }
    }, [editingMessageId, setLocalMessages, setInput, setEditingMessageId, refetchMessages])

    // Delete a message
    const handleDeleteMessage = useCallback(async (messageId: string) => {
        // Optimistic delete
        setLocalMessages(prev => prev.filter(m => m.id !== messageId))

        try {
            const response = await fetch(`/api/aioptimise/messages/${messageId}`, {
                method: 'DELETE'
            })

            if (!response.ok) {
                throw new Error('Failed to delete message')
            }

            toast.success('Message deleted')
        } catch (error) {
            console.error('Error deleting message:', error)
            toast.error('Failed to delete message')
            refetchMessages()
        }
    }, [setLocalMessages, refetchMessages])

    // Copy message content to clipboard
    const handleCopyMessage = useCallback(async (message: Message) => {
        try {
            await navigator.clipboard.writeText(message.content)
            toast.success('Copied to clipboard')
        } catch (error) {
            console.error('Error copying message:', error)
            toast.error('Failed to copy')
        }
    }, [])

    // Save a message to user's saved items
    const handleSaveMessage = useCallback(async (messageId: string) => {
        try {
            const response = await fetch('/api/users/saved-messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messageId })
            })

            if (response.ok) {
                toast.success('Message saved')
            } else {
                throw new Error('Failed to save message')
            }
        } catch (error) {
            console.error('Error saving message:', error)
            toast.error('Failed to save message')
        }
    }, [])

    // Unsave a message
    const handleUnsaveMessage = useCallback(async (messageId: string) => {
        try {
            const response = await fetch(`/api/users/saved-messages/${messageId}`, {
                method: 'DELETE'
            })

            if (response.ok) {
                toast.success('Message unsaved')
            } else {
                throw new Error('Failed to unsave message')
            }
        } catch (error) {
            console.error('Error unsaving message:', error)
            toast.error('Failed to unsave message')
        }
    }, [])

    // Open reminder dialog for a message
    const handleRemindMe = useCallback((messageId: string) => {
        setSelectedMessageForReminder(messageId)
        openReminderDialog()
    }, [setSelectedMessageForReminder, openReminderDialog])

    // Set a reminder for a message
    const handleSetReminder = useCallback(async (messageId: string, date: Date) => {
        try {
            const response = await fetch('/api/users/saved-messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messageId,
                    reminderAt: date.toISOString()
                })
            })

            if (response.ok) {
                toast.success(`Reminder set for ${format(date, 'MMM d, h:mm a')}`)
            } else {
                throw new Error('Failed to set reminder')
            }
        } catch (error) {
            console.error('Error setting reminder:', error)
            toast.error('Failed to set reminder')
        }
    }, [])

    // Pin a message
    const handlePinMessage = useCallback(async (messageId: string) => {
        try {
            const response = await fetch(`/api/aioptimise/messages/${messageId}/pin`, {
                method: 'POST'
            })

            if (response.ok) {
                toast.success('Message pinned')
                refetchMessages()
            } else {
                throw new Error('Failed to pin message')
            }
        } catch (error) {
            console.error('Error pinning message:', error)
            toast.error('Failed to pin message')
        }
    }, [refetchMessages])

    // Unpin a message
    const handleUnpinMessage = useCallback(async (messageId: string) => {
        try {
            const response = await fetch(`/api/aioptimise/messages/${messageId}/pin`, {
                method: 'DELETE'
            })

            if (response.ok) {
                toast.success('Message unpinned')
                refetchMessages()
            } else {
                throw new Error('Failed to unpin message')
            }
        } catch (error) {
            console.error('Error unpinning message:', error)
            toast.error('Failed to unpin message')
        }
    }, [refetchMessages])

    // Add reaction to a message
    const handleAddReaction = useCallback(async (messageId: string, emoji: string) => {
        try {
            const response = await fetch(`/api/aioptimise/messages/${messageId}/reactions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ emoji })
            })

            if (!response.ok) {
                throw new Error('Failed to add reaction')
            }
        } catch (error) {
            console.error('Error adding reaction:', error)
            toast.error('Failed to add reaction')
        }
    }, [])

    // Remove reaction from a message
    const handleRemoveReaction = useCallback(async (messageId: string, emoji: string) => {
        try {
            // Using POST to toggle off
            const response = await fetch(`/api/aioptimise/messages/${messageId}/reactions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ emoji })
            })

            if (!response.ok) {
                throw new Error('Failed to remove reaction')
            }
        } catch (error) {
            console.error('Error removing reaction:', error)
            toast.error('Failed to remove reaction')
        }
    }, [])

    return {
        // Editing
        handleEditMessage,
        handleCancelEdit,
        handleUpdateMessage,

        // CRUD
        handleDeleteMessage,
        handleCopyMessage,

        // Saved messages
        handleSaveMessage,
        handleUnsaveMessage,

        // Reminders
        handleRemindMe,
        handleSetReminder,

        // Pins
        handlePinMessage,
        handleUnpinMessage,

        // Reactions
        handleAddReaction,
        handleRemoveReaction,
    }
}
