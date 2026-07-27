// usePusherTyping.test.ts - Tests for Pusher typing indicators hook
/// <reference types="jest" />

import { renderHook, act } from '@testing-library/react'
import { usePusherTyping } from '../usePusherTyping'

// Mock Pusher config and client
const mockChannel = {
    bind: jest.fn(),
    unbind: jest.fn(),
    trigger: jest.fn(),
    subscribed: true, // Simulate already subscribed
}

const mockPusher = {
    channel: jest.fn(() => mockChannel),
    subscribe: jest.fn(() => mockChannel),
    connection: {
        state: 'connected',
        bind: jest.fn(),
        unbind: jest.fn(),
    },
}

jest.mock('@/lib/pusher-config', () => ({
    getPusherClient: jest.fn(() => mockPusher),
    PUSHER_CHANNELS: {
        threadPresence: (id: string) => `presence-thread-${id}`,
    },
}))

jest.mock('next-auth/react', () => ({
    useSession: jest.fn(() => ({
        data: { user: { id: 'user-1', name: 'User 1' } },
        status: 'authenticated',
    })),
}))

describe('usePusherTyping', () => {
    const originalEnv = process.env

    beforeEach(() => {
        jest.clearAllMocks()
        process.env = { ...originalEnv, NEXT_PUBLIC_PUSHER_KEY: 'test-key' }
    })

    afterAll(() => {
        process.env = originalEnv
    })

    it('should return initial state', () => {
        const { result } = renderHook(() =>
            usePusherTyping({
                threadId: 'thread-123',
            })
        )

        expect(result.current.typingUsers).toEqual([])
        expect(typeof result.current.startTyping).toBe('function')
        expect(typeof result.current.stopTyping).toBe('function')
    })

    it('should trigger typing event when startTyping is called', () => {
        const { result } = renderHook(() =>
            usePusherTyping({
                threadId: 'thread-123',
            })
        )

        // Simulate subscription success
        const subscriptionCallback = mockChannel.bind.mock.calls.find(
            call => call[0] === 'pusher:subscription_succeeded'
        )?.[1]

        act(() => {
            if (subscriptionCallback) subscriptionCallback()
        })

        act(() => {
            result.current.startTyping()
        })

        expect(mockChannel.trigger).toHaveBeenCalledWith(
            'client-typing-start',
            expect.objectContaining({
                userId: 'user-1',
            })
        )
    })

    it('should trigger stop typing event', () => {
        const { result } = renderHook(() =>
            usePusherTyping({
                threadId: 'thread-123',
            })
        )

        // Simulate subscription success
        const subscriptionCallback = mockChannel.bind.mock.calls.find(
            call => call[0] === 'pusher:subscription_succeeded'
        )?.[1]

        act(() => {
            if (subscriptionCallback) subscriptionCallback()
            // Must start typing first to set ref
            result.current.startTyping()
        })

        mockChannel.trigger.mockClear()

        act(() => {
            result.current.stopTyping()
        })

        expect(mockChannel.trigger).toHaveBeenCalledWith(
            'client-typing-stop',
            expect.objectContaining({
                userId: 'user-1',
            })
        )
    })

    it('should bind to typing events on mount', () => {
        renderHook(() =>
            usePusherTyping({
                threadId: 'thread-123',
            })
        )

        expect(mockChannel.bind).toHaveBeenCalledWith(
            'client-typing-start',
            expect.any(Function)
        )
        expect(mockChannel.bind).toHaveBeenCalledWith(
            'client-typing-stop',
            expect.any(Function)
        )
    })

    it('should handle null pusher gracefully', () => {
        const { getPusherClient } = jest.requireMock('@/lib/pusher-config')
        ;(getPusherClient as jest.Mock).mockReturnValueOnce(null)

        const { result } = renderHook(() =>
            usePusherTyping({
                threadId: 'thread-123',
            })
        )

        // Should not crash
        expect(result.current.typingUsers).toEqual([])

        // Should not throw when calling functions
        act(() => {
            result.current.startTyping()
            result.current.stopTyping()
        })
    })
})
