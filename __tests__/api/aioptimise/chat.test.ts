// Polyfill for streaming
const { TextEncoder, TextDecoder } = require('util')
global.TextEncoder = TextEncoder
global.TextDecoder = TextDecoder

// Mock TransformStream
global.TransformStream = class {
    readable = {}
    writable = {
        getWriter: () => ({
            close: jest.fn(),
            write: jest.fn(),
            releaseLock: jest.fn(),
        }),
    }
} as any

import { POST } from '@/app/(main)/api/aioptimise/chat/route'
import { RequestValidator } from '@/lib/services/chat/request-validator'
import { ChatService } from '@/lib/services/chat/chat-service'

// Mock dependencies
jest.mock('@/lib/services/chat/request-validator', () => ({
    RequestValidator: {
        validateRequest: jest.fn(),
    },
}))

jest.mock('@/lib/services/chat/chat-service', () => ({
    ChatService: {
        handleChatRequest: jest.fn(),
    },
}))

describe('/api/aioptimise/chat', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    it('should delegate handling to ChatService and return stream', async () => {
        // Setup mock validation success
        const mockUser = { id: 'user-1' }
        const mockBody = { messages: [] }
            ; (RequestValidator.validateRequest as jest.Mock).mockResolvedValue({
                user: mockUser,
                body: mockBody,
            })

            // Setup mock chat service
            ; (ChatService.handleChatRequest as jest.Mock).mockResolvedValue(undefined)

        const req = {
            json: jest.fn(), // Not used if validateRequest is mocked? validateRequest takes request.
        } as any

        const response = await POST(req)

        expect(RequestValidator.validateRequest).toHaveBeenCalledWith(req)
        expect(ChatService.handleChatRequest).toHaveBeenCalledWith(
            'user-1',
            mockBody,
            expect.anything(), // writer
            expect.anything() // encoder
        )
        expect(response).toBeDefined()
        expect(response.status).toBe(200)
        expect(response.headers.get('Content-Type')).toBe('text/event-stream')
    })

    it('should return 500 when validation fails with generic error', async () => {
        ; (RequestValidator.validateRequest as jest.Mock).mockRejectedValue(new Error('Validation failed'))

        const req = {} as any
        const response = await POST(req)

        expect(response.status).toBe(500)
        // The implementation catches error and returns status from error or 500
    })

    it('should return custom status code if error has status', async () => {
        const error: any = new Error('Unauthorized')
        error.status = 401
            ; (RequestValidator.validateRequest as jest.Mock).mockRejectedValue(error)

        const req = {} as any
        const response = await POST(req)

        expect(response.status).toBe(401)
    })
})
