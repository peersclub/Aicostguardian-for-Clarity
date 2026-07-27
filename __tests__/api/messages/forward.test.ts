// API Route Test: /api/messages/forward
/// <reference types="jest" />

import { mockPrisma } from '../__mocks__/prisma'

// Mock dependencies
jest.mock('@/lib/prisma', () => ({
    prisma: mockPrisma,
}))

jest.mock('@/lib/auth-config', () => ({
    authOptions: {}
}))

import { getServerSession } from 'next-auth'
import { POST } from '@/app/(main)/api/messages/forward/route'
import { NextRequest } from 'next/server'

// Mock getServerSession
const mockGetServerSession = getServerSession as jest.MockedFunction<typeof getServerSession>

// Helper to create mock request
const createMockRequest = (body: any) => ({
    json: async () => body
} as NextRequest)

describe('POST /api/messages/forward', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    describe('Authentication', () => {
        it('should return 401 for unauthenticated requests', async () => {
            mockGetServerSession.mockResolvedValue(null)
            const req = createMockRequest({ messageId: 'msg-1', targetThreadId: 'thread-2' })
            const response = await POST(req)
            const data = await response.json()

            expect(response.status).toBe(401)
            expect(data.error).toBe('Unauthorized')
        })
    })

    describe('Validation', () => {
        it('should return 400 for invalid body', async () => {
            mockGetServerSession.mockResolvedValue({ user: { id: 'user-1' } })
            const req = createMockRequest({}) // Missing fields
            const response = await POST(req)

            expect(response.status).toBe(400)
        })
    })

    describe('Business Logic', () => {
        const mockUser = { id: 'user-1', email: 'test@example.com' }
        const mockSourceThread = { id: 'thread-1', isForwardingAllowed: true }
        const mockTargetThread = { id: 'thread-2', userId: 'user-1' }
        const mockMessage = {
            id: 'msg-1',
            content: 'Hello World',
            role: 'user',
            threadId: 'thread-1',
            forwardCount: 0,
            aiAttachments: [],
            thread: mockSourceThread,
            createdAt: new Date(),
            user: mockUser
        }

        beforeEach(() => {
            mockGetServerSession.mockResolvedValue({ user: mockUser })
        })

        it('should return 404 if source message not found', async () => {
            mockPrisma.aIMessage.findUnique.mockResolvedValue(null)

            const req = createMockRequest({ messageId: 'msg-999', targetThreadId: 'thread-2' })
            const response = await POST(req)
            const data = await response.json()

            expect(response.status).toBe(404)
            expect(data.error).toBe('Message not found')
        })

        it('should return 403 if forwarding disabled on source thread', async () => {
            mockPrisma.aIMessage.findUnique.mockResolvedValue({
                ...mockMessage,
                thread: { ...mockSourceThread, isForwardingAllowed: false }
            })

            const req = createMockRequest({ messageId: 'msg-1', targetThreadId: 'thread-2' })
            const response = await POST(req)
            const data = await response.json()

            expect(response.status).toBe(403)
            expect(data.error).toBe('Forwarding is disabled for this thread')
        })

        it('should return 404 if target thread not accessible', async () => {
            mockPrisma.aIMessage.findUnique.mockResolvedValue(mockMessage)
            mockPrisma.aIThread.findUnique.mockResolvedValue(null) // Target not found

            const req = createMockRequest({ messageId: 'msg-1', targetThreadId: 'thread-missing' })
            const response = await POST(req)

            expect(response.status).toBe(404)
        })

        it('should successfully forward a message', async () => {
            mockPrisma.aIMessage.findUnique.mockResolvedValue(mockMessage)
            mockPrisma.aIThread.findUnique.mockResolvedValue(mockTargetThread)

            mockPrisma.aIMessage.create.mockResolvedValue({
                id: 'new-msg-1',
                content: 'Hello World',
                isForwarded: true,
                forwardedFromId: 'msg-1',
                forwardCount: 1
            })

            const req = createMockRequest({ messageId: 'msg-1', targetThreadId: 'thread-2' })
            const response = await POST(req)
            const data = await response.json()

            expect(response.status).toBe(200) // Default for NextResponse.json is 200
            expect(data.isForwarded).toBe(true)
            expect(data.forwardCount).toBe(1)
            expect(mockPrisma.aIMessage.create).toHaveBeenCalledWith(expect.objectContaining({
                data: expect.objectContaining({
                    forwardedFromId: 'msg-1',
                    forwardCount: 1,
                    isForwarded: true
                })
            }))
        })

        it('should forward message with attachments', async () => {
            const messageWithAttachments = {
                ...mockMessage,
                aiAttachments: [
                    {
                        id: 'att-1',
                        name: 'test.pdf',
                        type: 'file',
                        url: 'https://example.com/test.pdf',
                        size: 1024,
                        mimeType: 'application/pdf'
                    }
                ]
            }

            mockPrisma.aIMessage.findUnique.mockResolvedValue(messageWithAttachments)
            mockPrisma.aIThread.findUnique.mockResolvedValue(mockTargetThread)

            mockPrisma.aIMessage.create.mockResolvedValue({
                id: 'new-msg-2',
                content: 'Hello World',
                isForwarded: true
            })

            const req = createMockRequest({ messageId: 'msg-1', targetThreadId: 'thread-2' })
            await POST(req)

            expect(mockPrisma.aIAttachment.createMany).toHaveBeenCalledWith({
                data: expect.arrayContaining([
                    expect.objectContaining({
                        name: 'test.pdf',
                        messageId: 'new-msg-2',
                        threadId: 'thread-2'
                    })
                ])
            })
        })
    })

})
