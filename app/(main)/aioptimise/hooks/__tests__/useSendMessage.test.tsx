// useSendMessage.test.ts - Tests for the core messaging hook
/// <reference types="jest" />

import { renderHook, act, waitFor } from '@testing-library/react'
import { useSendMessage } from '../useSendMessage'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import { toast } from 'sonner'

// Mock next/navigation
jest.mock('next/navigation', () => ({
    useRouter: () => ({
        push: jest.fn(),
        replace: jest.fn(),
    }),
}))

// Mock sonner toast
jest.mock('sonner', () => ({
    toast: {
        error: jest.fn(),
        success: jest.fn(),
        warning: jest.fn(),
        info: jest.fn(),
    },
}))

// Mock constants
jest.mock('../../constants', () => ({
    MODELS: [
        { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'openai', requiresApiKey: true },
        { id: 'claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'anthropic', requiresApiKey: true },
    ],
}))

// Mock pusher config
jest.mock('@/lib/pusher-config', () => ({
    PUSHER_CHANNELS: {
        thread: (id: string) => `thread-${id}`,
    },
}))

// Wrapper for React Query
const createWrapper = () => {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
        },
    })
    const TestWrapper = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    )
    return TestWrapper
}

// Default hook options
const createDefaultOptions = (overrides = {}) => ({
    currentThreadId: 'thread-123',
    user: { id: 'user-1', name: 'Test User', email: 'test@example.com' },
    projectContext: null,
    streamResponse: true,
    promptAnalysis: null,
    selectedMode: 'chat',
    attachments: [],
    pusher: null,
    hasValidKey: jest.fn().mockReturnValue(true),
    setLocalMessages: jest.fn(),
    setAttachments: jest.fn(),
    setInput: jest.fn(),
    setCurrentCost: jest.fn(),
    setCurrentCo2: jest.fn(),
    refetchMessages: jest.fn().mockResolvedValue(undefined),
    refetchThreads: jest.fn(),
    handleUpdateMessage: jest.fn().mockResolvedValue(undefined),
    editingMessageId: null,
    ...overrides,
})

describe('useSendMessage', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        global.fetch = jest.fn()
    })

    describe('Initial State', () => {
        it('should return initial state with isLoading false', () => {
            const { result } = renderHook(
                () => useSendMessage(createDefaultOptions()),
                { wrapper: createWrapper() }
            )

            expect(result.current.isLoading).toBe(false)
            expect(result.current.isStreaming).toBe(false)
            expect(result.current.isAbsorberMode).toBe(false)
            expect(result.current.isTogglingAbsorber).toBe(false)
        })

        it('should expose handleSendMessage function', () => {
            const { result } = renderHook(
                () => useSendMessage(createDefaultOptions()),
                { wrapper: createWrapper() }
            )

            expect(typeof result.current.handleSendMessage).toBe('function')
        })

        it('should expose retryMessage function', () => {
            const { result } = renderHook(
                () => useSendMessage(createDefaultOptions()),
                { wrapper: createWrapper() }
            )

            expect(typeof result.current.retryMessage).toBe('function')
        })
    })

    describe('handleSendMessage', () => {
        it('should not send empty messages', async () => {
            const options = createDefaultOptions()
            const { result } = renderHook(
                () => useSendMessage(options),
                { wrapper: createWrapper() }
            )

            await act(async () => {
                await result.current.handleSendMessage('', 'chat')
            })

            expect(global.fetch).not.toHaveBeenCalled()
        })

        it('should not send when only whitespace', async () => {
            const options = createDefaultOptions()
            const { result } = renderHook(
                () => useSendMessage(options),
                { wrapper: createWrapper() }
            )

            await act(async () => {
                await result.current.handleSendMessage('   ', 'chat')
            })

            expect(global.fetch).not.toHaveBeenCalled()
        })

        it('should warn if files are still uploading', async () => {
            const options = createDefaultOptions({
                attachments: [{ id: 'temp-123', name: 'uploading.pdf' }],
            })
            const { result } = renderHook(
                () => useSendMessage(options),
                { wrapper: createWrapper() }
            )

            await act(async () => {
                await result.current.handleSendMessage('Test message', 'chat')
            })

            expect(toast.warning).toHaveBeenCalledWith(
                'Please wait for files to finish uploading',
                expect.any(Object)
            )
            expect(global.fetch).not.toHaveBeenCalled()
        })

        it('should call handleUpdateMessage when editing', async () => {
            const mockHandleUpdate = jest.fn().mockResolvedValue(undefined)
            const options = createDefaultOptions({
                editingMessageId: 'msg-edit-123',
                handleUpdateMessage: mockHandleUpdate,
            })

            const { result } = renderHook(
                () => useSendMessage(options),
                { wrapper: createWrapper() }
            )

            await act(async () => {
                await result.current.handleSendMessage('Updated content', 'chat')
            })

            expect(mockHandleUpdate).toHaveBeenCalledWith('Updated content')
            expect(global.fetch).not.toHaveBeenCalled()
        })

        it('should clear input and attachments on send', async () => {
            const mockSetInput = jest.fn()
            const mockSetAttachments = jest.fn()

                // Mock non-streaming response
                ; (global.fetch as jest.Mock).mockResolvedValue({
                    ok: true,
                    json: () => Promise.resolve({ content: 'Response' }),
                })

            const options = createDefaultOptions({
                streamResponse: false,
                setInput: mockSetInput,
                setAttachments: mockSetAttachments,
            })

            const { result } = renderHook(
                () => useSendMessage(options),
                { wrapper: createWrapper() }
            )

            await act(async () => {
                await result.current.handleSendMessage('Test message', 'chat')
            })

            expect(mockSetInput).toHaveBeenCalledWith('')
            expect(mockSetAttachments).toHaveBeenCalledWith([])
        })

        it('should set isLoading during request', async () => {
            let resolveRequest: () => void
            const pendingPromise = new Promise<void>((resolve) => {
                resolveRequest = resolve
            })

                ; (global.fetch as jest.Mock).mockImplementation(async () => {
                    await pendingPromise
                    return {
                        ok: true,
                        json: () => Promise.resolve({ content: 'Response' }),
                    }
                })

            const options = createDefaultOptions({ streamResponse: false })
            const { result } = renderHook(
                () => useSendMessage(options),
                { wrapper: createWrapper() }
            )

            let sendPromise: Promise<void>
            act(() => {
                sendPromise = result.current.handleSendMessage('Test', 'chat')
            })

            // Should be loading
            await waitFor(() => {
                expect(result.current.isLoading).toBe(true)
            })

            // Resolve and complete
            await act(async () => {
                resolveRequest!()
                await sendPromise
            })

            expect(result.current.isLoading).toBe(false)
        })

        it('should handle API errors gracefully', async () => {
            ; (global.fetch as jest.Mock).mockResolvedValue({
                ok: false,
                json: () => Promise.resolve({ error: 'Rate limit exceeded' }),
            })

            const options = createDefaultOptions()
            const { result } = renderHook(
                () => useSendMessage(options),
                { wrapper: createWrapper() }
            )

            await act(async () => {
                await result.current.handleSendMessage('Test message', 'chat')
            })

            expect(toast.error).toHaveBeenCalledWith('Rate limit exceeded')
        })

        it('should refetch messages after successful send', async () => {
            const mockRefetchMessages = jest.fn().mockResolvedValue(undefined)

                ; (global.fetch as jest.Mock).mockResolvedValue({
                    ok: true,
                    json: () => Promise.resolve({ content: 'Response' }),
                })

            const options = createDefaultOptions({
                streamResponse: false,
                refetchMessages: mockRefetchMessages,
            })

            const { result } = renderHook(
                () => useSendMessage(options),
                { wrapper: createWrapper() }
            )

            await act(async () => {
                await result.current.handleSendMessage('Test', 'chat')
            })

            expect(mockRefetchMessages).toHaveBeenCalled()
        })
    })

    describe('Absorber Mode', () => {
        it('should toggle absorber mode via API', async () => {
            ; (global.fetch as jest.Mock).mockResolvedValue({
                ok: true,
                json: () => Promise.resolve({ aiAbsorberMode: true, message: 'Enabled' }),
            })

            const options = createDefaultOptions()
            const { result } = renderHook(
                () => useSendMessage(options),
                { wrapper: createWrapper() }
            )

            await act(async () => {
                await result.current.toggleAbsorberMode(true)
            })

            expect(global.fetch).toHaveBeenCalledWith(
                '/api/aioptimise/threads/thread-123/absorber',
                expect.objectContaining({
                    method: 'PATCH',
                    body: JSON.stringify({ absorberMode: true }),
                })
            )
            expect(result.current.isAbsorberMode).toBe(true)
            expect(toast.success).toHaveBeenCalledWith('Enabled')
        })

        it('should handle absorber toggle errors', async () => {
            ; (global.fetch as jest.Mock).mockResolvedValue({
                ok: false,
                json: () => Promise.resolve({ error: 'Not allowed' }),
            })

            const options = createDefaultOptions()
            const { result } = renderHook(
                () => useSendMessage(options),
                { wrapper: createWrapper() }
            )

            await act(async () => {
                await result.current.toggleAbsorberMode(true)
            })

            expect(toast.error).toHaveBeenCalledWith('Not allowed')
            expect(result.current.isAbsorberMode).toBe(false)
        })

        it('should not toggle if no thread selected', async () => {
            const options = createDefaultOptions({ currentThreadId: undefined })
            const { result } = renderHook(
                () => useSendMessage(options),
                { wrapper: createWrapper() }
            )

            await act(async () => {
                await result.current.toggleAbsorberMode(true)
            })

            expect(global.fetch).not.toHaveBeenCalled()
        })
    })

    describe('Retry Message', () => {
        it('should show error when message not found', async () => {
            const options = createDefaultOptions()
            const { result } = renderHook(
                () => useSendMessage(options),
                { wrapper: createWrapper() }
            )

            await act(async () => {
                await result.current.retryMessage('nonexistent-msg')
            })

            expect(toast.error).toHaveBeenCalledWith('Cannot retry: message data not found')
        })
    })

    describe('Streaming Response', () => {
        it('should set isStreaming during stream processing', async () => {
            const mockStream = new ReadableStream({
                async start(controller) {
                    controller.enqueue(new TextEncoder().encode('data: {"type":"content","content":"Hello "}\n'))
                    await new Promise(r => setTimeout(r, 10))
                    controller.enqueue(new TextEncoder().encode('data: {"type":"content","content":"World"}\n'))
                    controller.enqueue(new TextEncoder().encode('data: [DONE]\n'))
                    controller.close()
                },
            })

                ; (global.fetch as jest.Mock).mockResolvedValue({
                    ok: true,
                    body: mockStream,
                })

            const options = createDefaultOptions({ streamResponse: true })
            const { result } = renderHook(
                () => useSendMessage(options),
                { wrapper: createWrapper() }
            )

            await act(async () => {
                await result.current.handleSendMessage('Test', 'chat')
            })

            // After completion, streaming should be false
            expect(result.current.isStreaming).toBe(false)
        })

        it('should handle metadata events in stream', async () => {
            const mockSetLocalMessages = jest.fn()
            const mockStream = new ReadableStream({
                start(controller) {
                    controller.enqueue(new TextEncoder().encode('data: {"type":"content","content":"Hello"}\n'))
                    controller.enqueue(new TextEncoder().encode('data: {"type":"metadata","metadata":{"cost":0.001,"totalTokens":100}}\n'))
                    controller.enqueue(new TextEncoder().encode('data: [DONE]\n'))
                    controller.close()
                },
            })

                ; (global.fetch as jest.Mock).mockResolvedValue({
                    ok: true,
                    body: mockStream,
                })

            const options = createDefaultOptions({
                streamResponse: true,
                setLocalMessages: mockSetLocalMessages,
            })

            const { result } = renderHook(
                () => useSendMessage(options),
                { wrapper: createWrapper() }
            )

            await act(async () => {
                await result.current.handleSendMessage('Test', 'chat')
            })

            // Verify setLocalMessages was called for metadata update
            expect(mockSetLocalMessages).toHaveBeenCalled()
        })
    })
})
