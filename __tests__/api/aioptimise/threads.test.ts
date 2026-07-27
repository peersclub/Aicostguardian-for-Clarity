// threads.test.ts - Tests for AIOptimise threads API routes
/// <reference types="jest" />

import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'

// Mock next-auth
jest.mock('next-auth', () => ({
    getServerSession: jest.fn(),
}))

// Mock prisma - use require path that jest can resolve
jest.mock('../../../lib/prisma', () => {
    const mockPrisma = {
        user: {
            findUnique: jest.fn(),
        },
        aIThread: {
            findMany: jest.fn(),
            create: jest.fn(),
            findFirst: jest.fn(),
        },
        aIMessage: {
            aggregate: jest.fn(),
            findMany: jest.fn(),
            count: jest.fn().mockResolvedValue(0),
        },
        threadCollaborator: {
            create: jest.fn(),
        },
        usageLog: {
            findMany: jest.fn(),
        },
    }
    return {
        __esModule: true,
        default: mockPrisma,
    }
})

import prisma from '../../../lib/prisma'
import { GET, POST } from '../../../app/(main)/api/aioptimise/threads/route'

describe('/api/aioptimise/threads', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    describe('GET', () => {
        it('should return 401 when not authenticated', async () => {
            ; (getServerSession as jest.Mock).mockResolvedValue(null)

            const req = {
                nextUrl: { searchParams: new URLSearchParams() }
            } as any
            const response = await GET(req)

            expect(response.status).toBe(401)
        })

        it('should return 404 when user not found', async () => {
            ; (getServerSession as jest.Mock).mockResolvedValue({
                user: { email: 'test@example.com' },
            })
                ; (prisma.user.findUnique as jest.Mock).mockResolvedValue(null)

            const req = {
                nextUrl: { searchParams: new URLSearchParams() }
            } as any
            const response = await GET(req)

            expect(response.status).toBe(404)
        })

        it('should return threads for authenticated user', async () => {
            const mockUser = { id: 'user-1', email: 'test@example.com' }
            const mockThreads = [
                {
                    id: 'thread-1',
                    title: 'Test Thread',
                    userId: 'user-1',
                    createdAt: new Date(),
                    lastMessageAt: new Date(),
                    collaborators: [],
                    _count: { messages: 5 },
                    messages: [],
                },
            ]

                ; (getServerSession as jest.Mock).mockResolvedValue({
                    user: { email: 'test@example.com' },
                })
                ; (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser)
                ; (prisma.aIThread.findMany as jest.Mock).mockResolvedValue(mockThreads)
                ; (prisma.aIMessage.aggregate as jest.Mock).mockResolvedValue({
                    _sum: { cost: 0.01, co2EmissionsGrams: 0.5 },
                })
                ; (prisma.aIMessage.findMany as jest.Mock).mockResolvedValue([])
                ; (prisma.usageLog.findMany as jest.Mock).mockResolvedValue([])

            const req = {
                nextUrl: { searchParams: new URLSearchParams() }
            } as any
            const response = await GET(req)

            expect(response.status).toBe(200)
            const data = await response.json()
            expect(data).toHaveProperty('threads')
            expect(Array.isArray(data.threads)).toBe(true)
        })
    })

    describe('POST', () => {
        it('should return 401 when not authenticated', async () => {
            ; (getServerSession as jest.Mock).mockResolvedValue(null)

            const req = {
                nextUrl: { searchParams: new URLSearchParams() },
                json: async () => ({ title: 'New Thread' })
            } as any
            const response = await POST(req)

            expect(response.status).toBe(401)
        })

        it('should create a new thread for authenticated user', async () => {
            const mockUser = {
                id: 'user-1',
                email: 'test@example.com',
                organizationId: 'org-1',
            }
            const mockCreatedThread = {
                id: 'thread-new',
                title: 'New Thread',
                userId: 'user-1',
                createdAt: new Date(),
                collaborators: [],
            }

                ; (getServerSession as jest.Mock).mockResolvedValue({
                    user: { email: 'test@example.com' },
                })
                ; (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser)
                ; (prisma.aIThread.create as jest.Mock).mockResolvedValue(mockCreatedThread)
                ; (prisma.threadCollaborator.create as jest.Mock).mockResolvedValue({})

            const req = {
                nextUrl: {
                    searchParams: new URLSearchParams()
                },
                json: async () => ({
                    title: 'New Thread',
                    threadType: 'STANDARD',
                })
            } as any
            const response = await POST(req)

            expect(response.status).toBe(200)
            const data = await response.json()
            expect(data).toHaveProperty('id')
        })
    })
})
