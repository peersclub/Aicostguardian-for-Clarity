'use client'

import { useState, useCallback } from 'react'
import { toast } from 'sonner'

interface ProjectContext {
    id: string
    threadId: string
    defaultModel?: string
    defaultProvider?: string
    systemPrompt?: string
    costLimit?: number
    contextFiles?: string[]
    [key: string]: any
}

interface UseProjectContextOptions {
    currentThreadId?: string
}

/**
 * Hook for managing project context and absorber mode
 * 
 * Handles:
 * - Loading project context for threads
 * - Managing absorber mode (learning mode for AI)
 * - Syncing project settings
 */
export function useProjectContext({ currentThreadId }: UseProjectContextOptions) {
    const [projectContext, setProjectContext] = useState<ProjectContext | null>(null)
    const [contextLoading, setContextLoading] = useState(false)
    const [isAbsorberMode, setIsAbsorberMode] = useState(false)

    const loadProjectContext = useCallback(async (threadId: string) => {
        setContextLoading(true)
        try {
            const response = await fetch(`/api/aioptimise/threads/${threadId}/context`)
            if (response.ok) {
                const data = await response.json()
                setProjectContext(data.context || null)
            } else {
                // No context exists yet, which is fine
                setProjectContext(null)
            }
        } catch (error) {
            console.error('Error loading project context:', error)
            setProjectContext(null)
        } finally {
            setContextLoading(false)
        }
    }, [])

    const fetchAbsorberMode = useCallback(async (threadId: string) => {
        try {
            const response = await fetch(`/api/aioptimise/threads/${threadId}`)
            if (response.ok) {
                const data = await response.json()
                // API returns thread directly, not nested in { thread: ... }
                setIsAbsorberMode(data.aiAbsorberMode ?? false)
            }
        } catch (error) {
            console.error('Error fetching absorber mode:', error)
        }
    }, [])

    const saveProjectContext = useCallback(async (context: Partial<ProjectContext>) => {
        if (!currentThreadId) {
            toast.error('No thread selected')
            return
        }

        try {
            const response = await fetch(`/api/aioptimise/threads/${currentThreadId}/context`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(context),
            })

            if (response.ok) {
                const data = await response.json()
                setProjectContext(data.context)
                toast.success('Project settings saved')
                return data.context
            } else {
                throw new Error('Failed to save project context')
            }
        } catch (error) {
            console.error('Error saving project context:', error)
            toast.error('Failed to save project settings')
            throw error
        }
    }, [currentThreadId])

    const isProjectSettingsActive = useCallback(() => {
        return !!(projectContext?.defaultModel && projectContext?.defaultProvider)
    }, [projectContext])

    return {
        // State
        projectContext,
        contextLoading,
        isAbsorberMode,

        // Actions
        loadProjectContext,
        fetchAbsorberMode,
        saveProjectContext,
        setProjectContext,
        setIsAbsorberMode,

        // Helpers
        isProjectSettingsActive,
    }
}
