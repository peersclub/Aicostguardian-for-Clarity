'use client'

import { useState, useCallback } from 'react'
import { toast } from 'sonner'

interface Reply {
    id: string
    content: string
    authorId: string
    authorName: string
    authorEmail: string
    authorAvatar?: string
    createdAt: string
    isEdited: boolean
    reactions: any[]
    mentions: any[]
    replies: Reply[]
}

interface Message {
    id: string
    content: string
    role: string
    timestamp: Date | string
}

interface UseThreadRepliesOptions {
    currentThreadId?: string
}

/**
 * Hook for managing thread replies (Slack-style threaded conversations)
 * 
 * Handles:
 * - Opening/closing reply panels
 * - Fetching replies for a message
 * - Sending new replies
 * - Reply reactions
 */
export function useThreadReplies({ currentThreadId }: UseThreadRepliesOptions) {
    const [threadRepliesOpen, setThreadRepliesOpen] = useState(false)
    const [threadReplies, setThreadReplies] = useState<Reply[]>([])
    const [selectedMessageForReplies, setSelectedMessageForReplies] = useState<Message | null>(null)

    const handleOpenThreadReplies = useCallback(async (message: Message) => {
        setSelectedMessageForReplies(message)
        setThreadRepliesOpen(true)
        setThreadReplies([]) // Clear previous

        try {
            const res = await fetch(`/api/aioptimise/messages/${message.id}/replies`)
            if (res.ok) {
                const data = await res.json()
                setThreadReplies(data.map((r: any) => ({
                    id: r.id,
                    content: r.content,
                    authorId: r.userId,
                    authorName: r.user.name || r.user.email,
                    authorEmail: r.user.email,
                    authorAvatar: r.user.image,
                    createdAt: r.createdAt,
                    isEdited: r.isEdited,
                    reactions: r.reactions || [],
                    mentions: r.mentions || [],
                    replies: []
                })))
            }
        } catch (e) {
            console.error("Failed to fetch replies", e)
        }
    }, [])

    const handleCloseThreadReplies = useCallback(() => {
        setThreadRepliesOpen(false)
        setSelectedMessageForReplies(null)
    }, [])

    const sendReply = useCallback(async (content: string) => {
        if (!selectedMessageForReplies || !currentThreadId) return

        try {
            const response = await fetch(`/api/aioptimise/messages/${selectedMessageForReplies.id}/replies`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content, threadId: currentThreadId })
            })

            if (response.ok) {
                const newReply = await response.json()
                setThreadReplies(prev => [...prev, {
                    id: newReply.id,
                    content: newReply.content,
                    authorId: newReply.userId,
                    authorName: newReply.user.name || newReply.user.email,
                    authorEmail: newReply.user.email,
                    authorAvatar: newReply.user.image,
                    createdAt: newReply.createdAt,
                    isEdited: false,
                    reactions: [],
                    mentions: [],
                    replies: []
                }])
                toast.success('Reply sent')
                return newReply
            } else {
                throw new Error('Failed to send reply')
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to send reply')
            throw error
        }
    }, [selectedMessageForReplies, currentThreadId])

    const addReplyReaction = useCallback(async (replyId: string, emoji: string) => {
        // TODO: Implement reaction API
        toast.info('Reactions coming soon')
    }, [])

    return {
        // State
        threadRepliesOpen,
        threadReplies,
        selectedMessageForReplies,

        // Actions
        openThreadReplies: handleOpenThreadReplies,
        closeThreadReplies: handleCloseThreadReplies,
        sendReply,
        addReplyReaction,
    }
}
