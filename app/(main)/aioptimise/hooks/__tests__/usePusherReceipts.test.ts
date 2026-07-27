// usePusherReceipts.test.ts - Tests for Pusher read receipts hook
/// <reference types="jest" />

import { renderHook, act } from '@testing-library/react'
import { usePusherReceipts } from '../usePusherReceipts'

// Mock Pusher config and client
const mockChannel = {
    bind: jest.fn(),
    unbind: jest.fn(),
    unbind_all: jest.fn(),
    trigger: jest.fn(),
}

const mockPusher = {
    channel: jest.fn(() => mockChannel),
    subscribe: jest.fn(() => mockChannel),
    unsubscribe: jest.fn(),
    connection: {
        state: 'connected',
        bind: jest.fn(),
        unbind: jest.fn(),
    },
}

jest.mock('next-auth/react', () => ({
    useSession: jest.fn(() => ({
        data: { user: { id: 'user-1', name: 'User 1' } },
        status: 'authenticated',
    })),
}))

jest.mock('@/lib/pusher-config', () => ({
    getPusherClient: jest.fn(() => mockPusher),
    PUSHER_CHANNELS: {
        thread: (id: string) => `thread-${id}`,
    },
    PUSHER_EVENTS: {
        MESSAGE_DELIVERED: 'message-delivered',
        MESSAGE_READ: 'message-read',
        RECEIPT_UPDATED: 'receipt-updated',
        MESSAGE_SENT: 'message-sent',
    },
}))

describe('usePusherReceipts', () => {
    const originalEnv = process.env

    beforeEach(() => {
        jest.clearAllMocks()
        process.env = { ...originalEnv, NEXT_PUBLIC_PUSHER_KEY: 'test-key' }
    })

    afterAll(() => {
        process.env = originalEnv
    })

    it('should subscribe to read receipt events', () => {
        renderHook(() => usePusherReceipts('thread-123', {
            onNewMessage: jest.fn(),
        }))

        expect(mockChannel.bind).toHaveBeenCalledWith(
            'message-read',
            expect.any(Function)
        )
    })

    it('should update receipts state when read receipt received', async () => {
        const { result } = renderHook(() => usePusherReceipts('thread-123'))

        // Get the handler that was bound
        const bindCall = mockChannel.bind.mock.calls.find(call => call[0] === 'message-read')
        const handler = bindCall[1]

        // Simulate receipt event
        act(() => {
            handler({
                messageId: 'msg-1',
                userId: 'user-2',
                readAt: '2023-01-01T12:00:00Z',
                userName: 'User 2'
            })
        })

        // Verify receipts state update
        expect(result.current.receipts.get('msg-1')).toBeDefined()
        expect(result.current.receipts.get('msg-1')?.[0].readAt).toBe('2023-01-01T12:00:00Z')
    })

    it('should not subscribe without threadId', () => {
        renderHook(() => usePusherReceipts(''))

        expect(mockPusher.subscribe).not.toHaveBeenCalled()
    })
})
