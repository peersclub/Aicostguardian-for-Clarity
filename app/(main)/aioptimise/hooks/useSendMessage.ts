'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { Message, Attachment, ThinkingStep, ModelOption } from '../types'
import { MODELS } from '../constants'
import { threadsKeys } from './query/useThreads'
import { PUSHER_CHANNELS } from '@/lib/pusher-config'
import type { Provider } from '@/lib/core/api-key.service'

interface UseSendMessageOptions {
    currentThreadId?: string
    user: {
        id: string
        name?: string | null
        email?: string | null
    }
    projectContext: any
    streamResponse: boolean
    promptAnalysis: any
    selectedMode: string
    attachments: Attachment[]
    pusher: any
    hasValidKey: (provider: Provider) => boolean
    setLocalMessages: React.Dispatch<React.SetStateAction<Message[]>>
    setAttachments: React.Dispatch<React.SetStateAction<Attachment[]>>
    setInput: React.Dispatch<React.SetStateAction<string>>
    setCurrentCost: React.Dispatch<React.SetStateAction<number>>
    setCurrentCo2: React.Dispatch<React.SetStateAction<number>>
    refetchMessages: () => Promise<any>
    refetchThreads: () => void  // Added to refresh sidebar after new thread creation
    handleUpdateMessage: (content: string) => Promise<void>
    editingMessageId: string | null
}

export interface UseSendMessageReturn {
    isLoading: boolean
    isStreaming: boolean
    handleSendMessage: (text: string, mode: string, modelOverride?: ModelOption) => Promise<void>
    retryMessage: (messageId: string) => Promise<void>
    isAbsorberMode: boolean
    setIsAbsorberMode: React.Dispatch<React.SetStateAction<boolean>>
    toggleAbsorberMode: (enabled: boolean) => Promise<void>
    isTogglingAbsorber: boolean
}

// Helper function to map provider for API key validation (anthropic -> claude)
const getApiKeyProvider = (provider: string): string => {
    const providerMap: Record<string, string> = {
        'anthropic': 'claude',
        'gemini': 'gemini',
        'openai': 'openai',
        'mistral': 'mistral',
        'perplexity': 'perplexity',
        'grok': 'grok',
        'cohere': 'cohere'
    }
    return providerMap[provider] || provider
}

export function useSendMessage({
    currentThreadId,
    user,
    projectContext,
    streamResponse,
    promptAnalysis,
    selectedMode,
    attachments,
    pusher,
    hasValidKey,
    setLocalMessages,
    setAttachments,
    setInput,
    setCurrentCost,
    setCurrentCo2,
    refetchMessages,
    refetchThreads,
    handleUpdateMessage,
    editingMessageId,
}: UseSendMessageOptions): UseSendMessageReturn {
    const router = useRouter()
    const queryClient = useQueryClient()
    const [isLoading, setIsLoading] = useState(false)
    const [isStreaming, setIsStreaming] = useState(false)
    const [isAbsorberMode, setIsAbsorberMode] = useState(false)
    const [isTogglingAbsorber, setIsTogglingAbsorber] = useState(false)
    // Store failed message payloads for retry
    const [failedMessages, setFailedMessages] = useState<Map<string, { text: string, mode: string, modelOverride?: ModelOption }>>(new Map())

    // Get effective model based on priority system
    const getEffectiveModel = useCallback(async (text: string, modelOverride?: ModelOption): Promise<ModelOption> => {
        if (modelOverride) return modelOverride

        if (projectContext?.defaultModel && projectContext?.defaultProvider) {
            const projectModel = MODELS.find(m =>
                m.id === projectContext.defaultModel && m.provider === projectContext.defaultProvider
            )
            if (projectModel) return projectModel
        }

        // Default model selection based on mode
        const analysis = promptAnalysis || { complexity: 'simple', suggestedModel: 'gpt-4o-mini' }
        const availableModels = MODELS.filter(model =>
            !model.requiresApiKey || hasValidKey(getApiKeyProvider(model.provider) as Provider)
        )

        if (availableModels.length === 0) {
            return MODELS[0]
        }

        if (selectedMode === 'coding') {
            if (analysis.complexity === 'expert') {
                return availableModels.find(m => m.id === 'claude-3-opus') || availableModels[0]
            }
            return availableModels.find(m => m.id === 'claude-3.5-sonnet') || availableModels.find(m => m.id === 'claude-3-sonnet') || availableModels[0]
        }

        if (selectedMode === 'creative') {
            return availableModels.find(m => m.id === 'gpt-4o') || availableModels[0]
        }

        if (selectedMode === 'analysis') {
            if (analysis.complexity === 'expert' || analysis.complexity === 'complex') {
                return availableModels.find(m => m.id === 'claude-3-opus') || availableModels[0]
            }
            return availableModels.find(m => m.id === 'gemini-pro') || availableModels[0]
        }

        return availableModels[0]
    }, [projectContext, promptAnalysis, selectedMode, hasValidKey])

    // Toggle absorber mode
    const toggleAbsorberMode = useCallback(async (enabled: boolean) => {
        if (!currentThreadId || isTogglingAbsorber) return

        try {
            setIsTogglingAbsorber(true)
            const response = await fetch(`/api/aioptimise/threads/${currentThreadId}/absorber`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ absorberMode: enabled }),
            })

            if (response.ok) {
                const data = await response.json()
                setIsAbsorberMode(data.aiAbsorberMode)
                toast.success(data.message)

                // When disabling absorber mode, refetch messages to show the summary
                if (!enabled && refetchMessages) {
                    await refetchMessages()
                }
            } else {
                const error = await response.json()
                toast.error(error.error || 'Failed to toggle absorber mode')
            }
        } catch (error) {
            console.error('Error toggling absorber mode:', error)
            toast.error('Failed to toggle absorber mode')
        } finally {
            setIsTogglingAbsorber(false)
        }
    }, [currentThreadId, isTogglingAbsorber, refetchMessages])

    // Main send message handler
    const handleSendMessage = useCallback(async (text: string, mode: string, modelOverride?: ModelOption) => {
        if (editingMessageId) {
            await handleUpdateMessage(text)
            return
        }

        // Check for pending uploads
        const hasPendingUploads = attachments.some(att => att.id.startsWith('temp-'))
        if (hasPendingUploads) {
            toast.warning('Please wait for files to finish uploading', {
                description: 'Some attachments are still processing.'
            })
            return
        }

        if (!text.trim() && attachments.length === 0) return

        const userMessage: Message = {
            id: `msg-${Date.now()}`,
            role: 'user',
            content: text,
            timestamp: new Date().toISOString(),
            attachments: [...attachments],
            status: 'sending' // Optimistic: show as sending immediately
        }

        setInput('')
        setAttachments([])

        // Absorber mode: send to human collaborators only
        if (isAbsorberMode) {
            setLocalMessages(prev => [...prev, userMessage])

            if (pusher && currentThreadId) {
                const channelName = PUSHER_CHANNELS.thread(currentThreadId)
                const channel = pusher.channel(channelName)
                if (channel) {
                    channel.trigger('client-message', {
                        threadId: currentThreadId,
                        message: text,
                        attachments,
                        isHumanToHuman: true,
                        userId: user.id,
                        userName: user.name || user.email
                    })
                }
            }

            if (currentThreadId) {
                try {
                    await fetch(`/api/aioptimise/threads/${currentThreadId}/messages`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            role: 'user',
                            content: text,
                            attachments,
                            isHumanMessage: true
                        })
                    })
                    refetchMessages()
                } catch (error) {
                    console.error('Error saving human message:', error)
                    toast.error('Failed to send message')
                    setLocalMessages(prev => prev.filter(m => m.id !== userMessage.id))
                }
            }

            toast.success('Message sent to collaborators', { duration: 2000, icon: '👥' })
            return
        }

        // Normal mode: get AI response
        try {
            setIsLoading(true)

            // Move critical setup logic INSIDE try block to ensure errors are caught and finally is executed
            const modelToUse = await getEffectiveModel(text, modelOverride)
            const apiKeyProvider = getApiKeyProvider(modelToUse.provider)

            const isInThread = currentThreadId
            if (!isInThread && modelToUse.requiresApiKey && !hasValidKey(apiKeyProvider as Provider)) {
                toast.error(`Please configure ${modelToUse.provider.toUpperCase()} API key first`)
                router.push('/settings/api-keys')
                setIsLoading(false)
                return
            }

            const thinkingSteps: ThinkingStep[] = [
                { id: '1', title: 'Analyzing request', content: 'Understanding your question and context', status: 'complete', duration: 800 },
                { id: '2', title: 'Processing information', content: 'Gathering relevant knowledge and data', status: 'complete', duration: 1200 },
                { id: '3', title: 'Generating response', content: 'Crafting a comprehensive answer', status: 'active' }
            ]

            const assistantMessage: Message = {
                id: `msg-${Date.now()}-assistant`,
                role: 'assistant',
                content: '',
                timestamp: new Date().toISOString(),
                model: modelToUse.name,
                provider: modelToUse.provider,
                status: 'streaming',
                thinkingSteps
            }

            setLocalMessages(prev => [...prev, userMessage])

            // Extract attachment IDs for AI processing (only for server-persisted attachments)
            const attachmentIds = attachments
                .filter(att => !att.id.startsWith('temp-')) // Exclude uploads in progress
                .map(att => att.id)

            // Setup timeout
            const controller = new AbortController()
            const timeoutId = setTimeout(() => controller.abort(), 60000) // 60s timeout

            // Track if a new thread was created during this request
            let newThreadCreated: { threadId: string; title: string } | null = null

            const res = await fetch('/api/aioptimise/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                signal: controller.signal,
                body: JSON.stringify({
                    threadId: currentThreadId,
                    message: text,
                    mode,
                    // Only send modelOverride if user manually selected a model
                    modelOverride: modelOverride ? {
                        provider: modelToUse.provider,
                        model: modelToUse.id
                    } : undefined,
                    attachmentIds, // Send attachment IDs for AI to read content
                    stream: streamResponse,
                    projectContext
                })
            })

            clearTimeout(timeoutId)

            if (!res.ok) {
                let errorMessage = 'Failed to send message';
                try {
                    const errorData = await res.json();
                    errorMessage = errorData.error || errorData.details || errorMessage;
                } catch (e) {
                    try {
                        const errorText = await res.text();
                        if (errorText) errorMessage = errorText;
                    } catch (e2) {
                        // usage of default message
                    }
                }
                throw new Error(errorMessage);
            }

            setLocalMessages(prev => prev.map(msg =>
                msg.id === userMessage.id ? { ...msg, status: 'complete' as const } : msg
            ))
            setLocalMessages(prev => [...prev, assistantMessage])

            if (streamResponse && res.body) {
                setIsStreaming(true)
                console.log('[useSendMessage] Starting SSE stream processing')
                const reader = res.body.getReader()
                const decoder = new TextDecoder()

                let fullContent = ''
                let buffer = ''
                let chunkCount = 0
                let rafScheduled = false // For batching updates

                while (true) {
                    const { done, value } = await reader.read()
                    if (done) {
                        console.log('[useSendMessage] Stream done, total chunks:', chunkCount)
                        // Ensure final content is rendered
                        setLocalMessages(prev => prev.map(msg =>
                            msg.id === assistantMessage.id ? { ...msg, content: fullContent } : msg
                        ))
                        break
                    }
                    chunkCount++

                    const chunk = decoder.decode(value, { stream: true })
                    buffer += chunk

                    const lines = buffer.split('\n')
                    buffer = lines.pop() || ''

                    for (const line of lines) {
                        if (line.startsWith('data: ')) {
                            const data = line.slice(6)
                            if (data === '[DONE]') break

                            try {
                                const parsed = JSON.parse(data)

                                if (parsed.type === 'content') {
                                    fullContent += parsed.content
                                    // Batch UI updates using requestAnimationFrame for smoother streaming
                                    if (!rafScheduled) {
                                        rafScheduled = true
                                        requestAnimationFrame(() => {
                                            setLocalMessages(prev => prev.map(msg =>
                                                msg.id === assistantMessage.id ? { ...msg, content: fullContent } : msg
                                            ))
                                            rafScheduled = false
                                        })
                                    }
                                } else if (parsed.type === 'metadata') {
                                    setLocalMessages(prev => prev.map(msg =>
                                        msg.id === assistantMessage.id
                                            ? {
                                                ...msg,
                                                metadata: parsed.metadata,
                                                cost: parsed.metadata?.cost || 0,
                                                tokens: parsed.metadata?.totalTokens || 0,
                                                co2EmissionsGrams: parsed.metadata?.co2EmissionsGrams,
                                                co2SavedGrams: parsed.metadata?.co2SavedGrams,
                                                energyConsumptionKwh: parsed.metadata?.energyConsumptionKwh,
                                                co2Equivalents: parsed.metadata?.co2Equivalents
                                            }
                                            : msg
                                    ))
                                } else if (parsed.type === 'tool_start') {
                                    const toolStep: ThinkingStep = {
                                        id: `tool-${Date.now()}`,
                                        title: `Using tool: ${parsed.tool}`,
                                        content: 'Executing tool...',
                                        status: 'active'
                                    }
                                    thinkingSteps.push(toolStep)
                                    setLocalMessages(prev => prev.map(msg =>
                                        msg.id === assistantMessage.id ? { ...msg, thinkingSteps: [...thinkingSteps] } : msg
                                    ))
                                } else if (parsed.type === 'tool_end') {
                                    const toolStep = thinkingSteps.find(s => s.title === `Using tool: ${parsed.tool}` && s.status === 'active')
                                    if (toolStep) {
                                        toolStep.status = 'complete'
                                        toolStep.content = `Result: ${JSON.stringify(parsed.result).slice(0, 100)}...`
                                        setLocalMessages(prev => prev.map(msg =>
                                            msg.id === assistantMessage.id ? { ...msg, thinkingSteps: [...thinkingSteps] } : msg
                                        ))
                                    }
                                } else if (parsed.type === 'error') {
                                    // Handle server-side errors
                                    console.error('Server error:', parsed.error)
                                    toast.error(parsed.error || 'An error occurred while processing your message')
                                    setLocalMessages(prev => prev.map(msg =>
                                        msg.id === assistantMessage.id
                                            ? { ...msg, status: 'error', content: parsed.error || 'An error occurred' }
                                            : msg
                                    ))
                                } else if (parsed.type === 'analysis') {
                                    // Handle analysis data (model selection info)
                                    console.log('Analysis:', parsed.analysis)
                                } else if (parsed.type === 'fallback_notification') {
                                    // Handle model fallback notifications
                                    console.log('Fallback notification:', parsed)
                                    toast.info(parsed.message || `Model switched: ${parsed.originalModel} → ${parsed.newModel}`, {
                                        duration: 8000,
                                        description: `${parsed.reason || 'Model unavailable'}. Check settings: ${parsed.settingsUrl || '/settings/api-keys'}`
                                    })
                                } else if (parsed.type === 'thread_created') {
                                    // DON'T navigate immediately - this would abort the stream!
                                    // Store the info and navigate AFTER stream completes
                                    console.log('[useSendMessage] Thread created event received, will navigate after stream completes:', parsed)
                                    newThreadCreated = {
                                        threadId: parsed.threadId,
                                        title: parsed.title
                                    }
                                    toast.success(`New conversation: ${parsed.title}`, { duration: 3000 })
                                }
                            } catch (e) {
                                console.warn('Failed to parse SSE data:', data, e)
                            }
                        }
                    }
                }

                setLocalMessages(prev => prev.map(msg =>
                    msg.id === assistantMessage.id
                        ? {
                            ...msg,
                            status: 'complete',
                            content: fullContent,
                            thinkingSteps: thinkingSteps.map(step => ({ ...step, status: 'complete' as const }))
                        }
                        : msg
                ))
                setIsStreaming(false)

                // DEBUG: Log whether a new thread was created
                console.log('[useSendMessage] Stream complete. newThreadCreated:', newThreadCreated)

                // If a new thread was created, now navigate to it (after stream is complete)
                if (newThreadCreated) {
                    console.log('[useSendMessage] New thread detected! Refreshing sidebar...')
                    // Force refresh thread list FIRST to include the new thread
                    await refetchThreads()
                    console.log('[useSendMessage] Sidebar refreshed. Navigating to new thread:', newThreadCreated.threadId)
                    // THEN use router.replace for smoother transition 
                    router.replace(`/aioptimise?thread=${newThreadCreated.threadId}`, { scroll: false })
                } else {
                    console.log('[useSendMessage] No new thread created (existing thread)')
                }
            } else {
                const data = await res.json()
                const completedMessage: Message = {
                    ...assistantMessage,
                    content: data.content,
                    cost: data.cost,
                    tokens: data.tokens,
                    latency: data.latency,
                    status: 'complete',
                    thinkingSteps: thinkingSteps.map(step => ({ ...step, status: 'complete' as const })),
                    co2EmissionsGrams: data.co2EmissionsGrams
                }
                setLocalMessages(prev => prev.map(msg =>
                    msg.id === assistantMessage.id ? completedMessage : msg
                ))
                setCurrentCost(prev => prev + (data.cost || 0))
                setCurrentCo2(prev => prev + (data.co2EmissionsGrams || 0))
            }

            await refetchMessages()

            // If this was a new thread (no currentThreadId passed), refresh threads list
            // so the new thread appears in the sidebar
            if (!currentThreadId) {
                console.log('[useSendMessage] New thread created, refreshing threads list')
                refetchThreads()
            }
        }
        catch (error: any) {
            let errorMessage = (error.message || 'Failed to send message') as string

            if (error.name === 'AbortError') {
                errorMessage = 'Request timed out - AI took too long to respond'
            } else if (errorMessage.includes('Failed to fetch') || errorMessage.includes('Load failed')) {
                errorMessage = 'Connection failed. The server may be restarting or unreachable.'
            }

            toast.error(errorMessage)
            console.error('AI MODE error:', error)

            // If we hadn't added the assistant message yet, do it now
            setLocalMessages(prev => {
                // Check if assistant message exists
                // Note: assistantMessage might be undefined if error happened before declaration
                // So we can't reliably use it here if error was very early.
                // Re-creating safety check:
                const errorAssistantId = `msg-${Date.now()}-assistant`
                const hasAssistantMsg = prev.some(msg => msg.id.includes('-assistant') && msg.timestamp > new Date(Date.now() - 5000).toISOString())

                if (hasAssistantMsg) {
                    return prev.map(msg =>
                        msg.id.includes('-assistant') && msg.status === 'streaming'
                            ? { ...msg, status: 'error', content: errorMessage || 'Sorry, I encountered an error. Please try again.' }
                            : msg
                    )
                } else {
                    return prev
                }
            })

            // Also mark the user message as failed so user can retry
            setLocalMessages(prev => prev.map(msg =>
                msg.id === userMessage.id ? { ...msg, status: 'failed' as const } : msg
            ))

            // Store the failed message payload for retry
            setFailedMessages(prev => {
                const newMap = new Map(prev)
                newMap.set(userMessage.id, { text, mode, modelOverride })
                return newMap
            })
        } finally {
            setIsLoading(false)
            setIsStreaming(false)
        }
    }, [
        editingMessageId,
        handleUpdateMessage,
        attachments,
        isAbsorberMode,
        currentThreadId,
        pusher,
        user.id,
        user.name,
        user.email,
        refetchMessages,
        getEffectiveModel,
        hasValidKey,
        router,
        streamResponse,
        projectContext,
        setLocalMessages,
        setAttachments,
        setInput,
        setCurrentCost,
        setCurrentCo2
    ])

    // Retry a failed message
    const retryMessage = useCallback(async (messageId: string) => {
        const payload = failedMessages.get(messageId)
        if (!payload) {
            toast.error('Cannot retry: message data not found')
            return
        }

        // Remove the failed message from the list
        setLocalMessages(prev => prev.filter(msg => msg.id !== messageId))

        // Remove from failed messages map
        setFailedMessages(prev => {
            const newMap = new Map(prev)
            newMap.delete(messageId)
            return newMap
        })

        // Resend
        await handleSendMessage(payload.text, payload.mode, payload.modelOverride)
    }, [failedMessages, handleSendMessage, setLocalMessages])

    return {
        isLoading,
        isStreaming,
        handleSendMessage,
        retryMessage,
        isAbsorberMode,
        setIsAbsorberMode,
        toggleAbsorberMode,
        isTogglingAbsorber
    }
}
