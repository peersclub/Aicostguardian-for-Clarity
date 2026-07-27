
import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'

// Mock next-auth
jest.mock('next-auth', () => ({
    getServerSession: jest.fn(),
}))

// Mock prisma
jest.mock('@/lib/prisma', () => {
    const mockPrisma = {
        aIThread: {
            findUnique: jest.fn(),
        },
        aIMessage: {
            findMany: jest.fn(),
            count: jest.fn(),
            create: jest.fn(),
        },
        aIAttachment: {
            findMany: jest.fn().mockResolvedValue([]),
        },
        usageLog: {
            findMany: jest.fn().mockResolvedValue([]),
        },
        threadCollaborator: {
            findFirst: jest.fn(),
            findMany: jest.fn().mockResolvedValue([]),
            create: jest.fn(),
        },
        messageReceipt: {
            create: jest.fn(),
            createMany: jest.fn(),
        },
    }
    return {
        __esModule: true,
        default: mockPrisma,
    }
})

// Mock pusher
jest.mock('@/lib/pusher-config', () => {
    const mockTrigger = jest.fn().mockResolvedValue({})
    const mockPusher = {
        trigger: mockTrigger,
    }
    return {
        getPusherServer: jest.fn(() => mockPusher),
        PUSHER_CHANNELS: {
            thread: (id: string) => `thread-${id}`,
        },
        PUSHER_EVENTS: {
            MESSAGE_SENT: 'message-sent',
        },
    }
})

// Mock notification service
jest.mock('@/lib/services/notification-service', () => ({
    notificationService: {
        notifyCollaboratorsInfo: jest.fn(),
    },
}))

import prisma from '@/lib/prisma'
import { GET, POST } from '@/app/(main)/api/aioptimise/threads/[id]/messages/route'

describe('/api/aioptimise/threads/[id]/messages', () => {
    const mockThreadId = 'thread-123'
    const mockUserId = 'user-1'

    beforeEach(() => {
        jest.clearAllMocks()
    })

    describe('GET', () => {
        it('should return 401 when not authenticated', async () => {
            ; (getServerSession as jest.Mock).mockResolvedValue(null)

            const req = {
                nextUrl: { searchParams: new URLSearchParams() }
            } as any
            const response = await GET(req, { params: { id: mockThreadId } })

            expect(response.status).toBe(401)
        })

        it('should return 404/403 when thread not found or access denied', async () => {
            ; (getServerSession as jest.Mock).mockResolvedValue({
                user: { id: mockUserId },
            })
                ; (prisma.aIThread.findUnique as jest.Mock).mockResolvedValue(null)

            const req = {
                nextUrl: { searchParams: new URLSearchParams() }
            } as any
            const response = await GET(req, { params: { id: mockThreadId } })

            // The implementation likely returns 404 or empty?
            // If findUnique fails check (OR condition), it returns null.
            // Code: if (!thread) return 404.
            // Let's assume 404 based on standard logic.
            // Using check from source: const thread = await prisma.aIThread.findUnique(...)
            // BUT wait, it checks where: { id: threadId, OR: [...] }.
            // If thread exists but user not authorized, findUnique returns null!
            // So it returns 404.

            expect(response.status).toBe(404)
        })

        it('should return messages for authorized user', async () => {
            ; (getServerSession as jest.Mock).mockResolvedValue({
                user: { id: mockUserId },
            })
                ; (prisma.aIThread.findUnique as jest.Mock).mockResolvedValue({ id: mockThreadId })
                ; (prisma.aIMessage.findMany as jest.Mock).mockResolvedValue([
                    {
                        id: 'msg-1',
                        content: 'Hello',
                        userId: mockUserId,
                        role: 'USER', // Added role
                        createdAt: new Date(),
                        reactions: [],
                        user: { id: mockUserId, name: 'User 1', image: null, email: 'test@example.com' },
                        usageLogId: null,
                    }
                ])
                ; (prisma.aIMessage.count as jest.Mock).mockResolvedValue(1)

            const req = {
                nextUrl: { searchParams: new URLSearchParams() }
            } as any
            const response = await GET(req, { params: { id: mockThreadId } })

            expect(response.status).toBe(200)
            const data = await response.json()
            expect(data.messages).toHaveLength(1)
        })
    })

    describe('POST', () => {
        it('should return 401 when not authenticated', async () => {
            ; (getServerSession as jest.Mock).mockResolvedValue(null)

            const req = {
                nextUrl: { searchParams: new URLSearchParams() },
                json: async () => ({ content: 'Hello' })
            } as any
            const response = await POST(req, { params: { id: mockThreadId } })

            expect(response.status).toBe(401)
        })

        it('should create message and trigger events', async () => {
            ; (getServerSession as jest.Mock).mockResolvedValue({
                user: { id: mockUserId, name: 'User 1' },
            })
                ; (prisma.aIThread.findUnique as jest.Mock).mockResolvedValue({
                    id: mockThreadId,
                    userId: mockUserId,
                    collaborators: []
                })
                ; (prisma.aIMessage.create as jest.Mock).mockResolvedValue({
                    id: 'new-msg',
                    content: 'Hello',
                    role: 'USER',
                    createdAt: new Date(),
                    userId: mockUserId,
                    threadId: mockThreadId
                })
                ; (prisma.threadCollaborator.findMany as jest.Mock).mockResolvedValue([])

            const req = {
                nextUrl: { searchParams: new URLSearchParams() },
                json: async () => ({ content: 'Hello', role: 'user' }) // Added role
            } as any
            const response = await POST(req, { params: { id: mockThreadId } })

            expect(response.status).toBe(201)
            expect(prisma.aIMessage.create).toHaveBeenCalled()
            // Verify Pusher trigger
            const { getPusherServer } = require('@/lib/pusher-config')
            expect(getPusherServer().trigger).toHaveBeenCalled()
        })
    })
})
