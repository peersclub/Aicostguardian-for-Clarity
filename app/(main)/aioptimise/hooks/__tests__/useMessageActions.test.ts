/**
 * @jest-environment jsdom
 */
import { renderHook, act } from '@testing-library/react'
import { useMessageActions } from '../useMessageActions'
import { Message } from '../../types'

// Mock fetch globally
const mockFetch = jest.fn()
global.fetch = mockFetch

// Mock sonner toast
jest.mock('sonner', () => ({
    toast: {
        success: jest.fn(),
        error: jest.fn(),
        info: jest.fn(),
    },
}))

describe('useMessageActions', () => {
    const mockSetLocalMessages = jest.fn()
    const mockRefetchMessages = jest.fn()
    const mockSetInput = jest.fn()
    const mockSetEditingMessageId = jest.fn()
    const mockOpenReminderDialog = jest.fn()
    const mockSetSelectedMessageForReminder = jest.fn()
    const mockTextareaRef = { current: null }

    const sampleMessage: Message = {
        id: 'msg-123',
        role: 'user',
        content: 'Test message',
        timestamp: new Date().toISOString(),
        status: 'complete',
    }

    const defaultProps = {
        currentThreadId: 'thread-123',
        localMessages: [sampleMessage],
        setLocalMessages: mockSetLocalMessages,
        refetchMessages: mockRefetchMessages,
        setInput: mockSetInput,
        editingMessageId: null as string | null,
        setEditingMessageId: mockSetEditingMessageId,
        textareaRef: mockTextareaRef,
        openReminderDialog: mockOpenReminderDialog,
        setSelectedMessageForReminder: mockSetSelectedMessageForReminder,
    }

    beforeEach(() => {
        jest.clearAllMocks()
        mockFetch.mockResolvedValue({
            ok: true,
            json: async () => ({}),
        })
    })

    const renderUseMessageActions = (props = defaultProps) => {
        return renderHook(() => useMessageActions(props))
    }

    it('should return all expected functions', () => {
        const { result } = renderUseMessageActions()

        expect(typeof result.current.handleEditMessage).toBe('function')
        expect(typeof result.current.handleCancelEdit).toBe('function')
        expect(typeof result.current.handleDeleteMessage).toBe('function')
        expect(typeof result.current.handleCopyMessage).toBe('function')
        expect(typeof result.current.handleSaveMessage).toBe('function')
        expect(typeof result.current.handleRemindMe).toBe('function')
        expect(typeof result.current.handlePinMessage).toBe('function')
    })

    describe('handleEditMessage', () => {
        it('should set input to message content and set editing ID', () => {
            const { result } = renderUseMessageActions()

            act(() => {
                result.current.handleEditMessage(sampleMessage)
            })

            expect(mockSetInput).toHaveBeenCalledWith('Test message')
            expect(mockSetEditingMessageId).toHaveBeenCalledWith('msg-123')
        })
    })

    describe('handleCancelEdit', () => {
        it('should clear editing state', () => {
            const { result } = renderUseMessageActions()

            act(() => {
                result.current.handleCancelEdit()
            })

            expect(mockSetEditingMessageId).toHaveBeenCalledWith(null)
            expect(mockSetInput).toHaveBeenCalledWith('')
        })
    })

    describe('handleRemindMe', () => {
        it('should set selected message and open reminder dialog', () => {
            const { result } = renderUseMessageActions()

            act(() => {
                result.current.handleRemindMe('msg-123')
            })

            expect(mockSetSelectedMessageForReminder).toHaveBeenCalledWith('msg-123')
            expect(mockOpenReminderDialog).toHaveBeenCalled()
        })
    })

    describe('handleDeleteMessage', () => {
        it('should update local messages optimistically', async () => {
            const { result } = renderUseMessageActions()

            await act(async () => {
                await result.current.handleDeleteMessage('msg-123')
            })

            expect(mockSetLocalMessages).toHaveBeenCalled()
        })
    })
})
