'use client'

import { useState, useCallback, useEffect } from 'react'

export interface Attachment {
    id: string
    name: string
    originalName: string
    type: 'IMAGE' | 'DOCUMENT' | 'AUDIO' | 'VIDEO' | 'CODE' | 'OTHER'
    mimeType: string
    size: number
    sizeFormatted: string
    url: string | null
    hasTextContent?: boolean
    isProcessed: boolean
    pageCount?: number
    dimensions?: { width: number; height: number }
    createdAt: string
    uploader?: {
        id: string
        name: string | null
        email: string
        image: string | null
    }
    messageId?: string
}

export interface AttachmentStats {
    totalCount: number
    totalSize: number
    totalSizeFormatted: string
    byType: {
        images: number
        documents: number
        audio: number
        video: number
        code: number
        other: number
    }
    byTypeSizes: {
        images: string
        documents: string
        audio: string
        video: string
    }
}

interface UseAttachmentsOptions {
    threadId: string | undefined
    enabled?: boolean
}

interface UseAttachmentsReturn {
    attachments: Attachment[]
    stats: AttachmentStats | null
    isLoading: boolean
    error: string | null
    fetchAttachments: () => Promise<void>
    deleteAttachment: (attachmentId: string) => Promise<boolean>
    downloadAttachment: (attachment: Attachment) => void
}

const defaultStats: AttachmentStats = {
    totalCount: 0,
    totalSize: 0,
    totalSizeFormatted: '0 Bytes',
    byType: {
        images: 0,
        documents: 0,
        audio: 0,
        video: 0,
        code: 0,
        other: 0,
    },
    byTypeSizes: {
        images: '0 Bytes',
        documents: '0 Bytes',
        audio: '0 Bytes',
        video: '0 Bytes',
    }
}

export function useAttachments({ threadId, enabled = true }: UseAttachmentsOptions): UseAttachmentsReturn {
    const [attachments, setAttachments] = useState<Attachment[]>([])
    const [stats, setStats] = useState<AttachmentStats | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const fetchAttachments = useCallback(async () => {
        if (!threadId) return

        setIsLoading(true)
        setError(null)

        try {
            const response = await fetch(`/api/aioptimise/threads/${threadId}/attachments`)

            if (!response.ok) {
                throw new Error('Failed to fetch attachments')
            }

            const data = await response.json()
            setAttachments(data.attachments || [])
            setStats(data.stats || defaultStats)
        } catch (err: any) {
            console.error('[useAttachments] Error:', err)
            setError(err.message || 'Failed to fetch attachments')
        } finally {
            setIsLoading(false)
        }
    }, [threadId])

    const deleteAttachment = useCallback(async (attachmentId: string): Promise<boolean> => {
        if (!threadId) return false

        try {
            const response = await fetch(
                `/api/aioptimise/threads/${threadId}/attachments?attachmentId=${attachmentId}`,
                { method: 'DELETE' }
            )

            if (!response.ok) {
                throw new Error('Failed to delete attachment')
            }

            // Remove from local state
            setAttachments(prev => prev.filter(a => a.id !== attachmentId))

            // Update stats
            const deleted = attachments.find(a => a.id === attachmentId)
            if (deleted && stats) {
                setStats({
                    ...stats,
                    totalCount: stats.totalCount - 1,
                    totalSize: stats.totalSize - deleted.size,
                })
            }

            return true
        } catch (err: any) {
            console.error('[useAttachments] Delete error:', err)
            setError(err.message || 'Failed to delete attachment')
            return false
        }
    }, [threadId, attachments, stats])

    const downloadAttachment = useCallback((attachment: Attachment) => {
        if (!attachment.url) {
            console.error('[useAttachments] No URL for attachment')
            return
        }

        // Create a temporary link and click it
        const link = document.createElement('a')
        link.href = attachment.url
        link.download = attachment.originalName
        link.target = '_blank'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }, [])

    // Auto-fetch when threadId changes
    useEffect(() => {
        if (enabled && threadId) {
            fetchAttachments()
        }
    }, [enabled, threadId, fetchAttachments])

    return {
        attachments,
        stats,
        isLoading,
        error,
        fetchAttachments,
        deleteAttachment,
        downloadAttachment,
    }
}
