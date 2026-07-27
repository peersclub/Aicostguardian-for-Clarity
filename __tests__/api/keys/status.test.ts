// API Route Test: /api/keys/status
/// <reference types="jest" />

import { mockPrisma, mockPrismaUser, mockApiKey } from '../__mocks__/prisma'
import { mockSession } from '../__mocks__/auth'

// Mock dependencies FIRST before any imports
jest.mock('@/lib/prisma', () => ({
    prisma: mockPrisma,
}))

// Get the mocked getServerSession from jest.setup.js
import { getServerSession } from 'next-auth'
import { GET } from '@/app/(main)/api/keys/status/route'

const mockGetServerSession = getServerSession as jest.MockedFunction<typeof getServerSession>

describe('GET /api/keys/status', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        mockPrisma.organizationMember.findMany.mockResolvedValue([])
    })

    describe('Authentication', () => {
        it('should return 401 for unauthenticated requests', async () => {
            mockGetServerSession.mockResolvedValue(null)

            const response = await GET()
            const data = await response.json()

            expect(response.status).toBe(401)
            expect(data.error).toBe('Unauthorized')
        })

        it('should return 401 when session has no email', async () => {
            mockGetServerSession.mockResolvedValue({ user: {} })

            const response = await GET()
            const data = await response.json()

            expect(response.status).toBe(401)
            expect(data.error).toBe('Unauthorized')
        })
    })

    describe('Success Cases', () => {
        it('should return API key status for authenticated user with keys', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                apiKeys: [
                    { ...mockApiKey, provider: 'openai', isActive: true },
                    { ...mockApiKey, id: 'key-2', provider: 'anthropic', isActive: true },
                ],
            })

            const response = await GET()
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.hasAnyKeys).toBe(true)
            expect(data.totalKeys).toBe(2)
            expect(data.providers).toContain('openai')
            expect(data.providers).toContain('anthropic')
            expect(data.keysByProvider).toEqual({
                openai: 1,
                anthropic: 1,
            })
        })

        it('should return empty status when user has no keys', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                apiKeys: [],
            })

            const response = await GET()
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.hasAnyKeys).toBe(false)
            expect(data.totalKeys).toBe(0)
            expect(data.providers).toEqual([])
            expect(data.keysByProvider).toEqual({})
        })

        it('should only count active keys', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                apiKeys: [
                    { ...mockApiKey, provider: 'openai', isActive: true },
                    { ...mockApiKey, id: 'key-2', provider: 'openai', isActive: false }, // Inactive
                    { ...mockApiKey, id: 'key-3', provider: 'anthropic', isActive: true },
                ],
            })

            const response = await GET()
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.totalKeys).toBe(2) // Only active keys
            expect(data.keysByProvider.openai).toBe(1) // Only 1 active OpenAI key
        })

        it('should aggregate multiple keys from same provider', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                apiKeys: [
                    { ...mockApiKey, id: 'key-1', provider: 'openai', isActive: true },
                    { ...mockApiKey, id: 'key-2', provider: 'openai', isActive: true },
                    { ...mockApiKey, id: 'key-3', provider: 'openai', isActive: true },
                ],
            })

            const response = await GET()
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.totalKeys).toBe(3)
            expect(data.keysByProvider.openai).toBe(3)
            expect(data.providers).toEqual(['openai'])
        })
    })

    describe('Error Cases', () => {
        it('should return 404 when user not found', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)
            mockPrisma.user.findUnique.mockResolvedValue(null)

            const response = await GET()
            const data = await response.json()

            expect(response.status).toBe(404)
            expect(data.error).toBe('User not found')
        })

        it('should return 500 on database error', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)
            mockPrisma.user.findUnique.mockRejectedValue(new Error('Database connection failed'))

            const response = await GET()
            const data = await response.json()

            expect(response.status).toBe(500)
            expect(data.error).toBe('Failed to check API key status')
        })
    })

    describe('Database Queries', () => {
        it('should query with correct email', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)
            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                apiKeys: [],
            })

            await GET()

            expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
                where: { email: mockSession.user.email },
                include: { apiKeys: true },
            })
        })
    })
})
