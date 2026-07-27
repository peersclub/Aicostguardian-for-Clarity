// API Route Test: /api/organization/members
/// <reference types="jest" />

import { mockPrisma, mockPrismaUser, mockOrganization } from '../__mocks__/prisma'
import { mockSession } from '../__mocks__/auth'

// Mock dependencies FIRST before any imports
jest.mock('@/lib/prisma', () => {
    const { mockPrisma } = require('../__mocks__/prisma')
    return {
        __esModule: true,
        default: mockPrisma,
        prisma: mockPrisma,
    }
})

// Mock next-auth/next to avoid ESM module issues
jest.mock('next-auth/next', () => ({
    getServerSession: jest.fn().mockResolvedValue({
        user: {
            id: 'test-user-1',
            name: 'Test User',
            email: 'test@example.com',
        },
        expires: '2025-12-31',
    }),
}))

// Mock auth-config to avoid importing real auth options
jest.mock('@/lib/auth-config', () => ({
    authOptions: {},
}))

// Get the mocked getServerSession
import { getServerSession } from 'next-auth/next'
import { GET } from '@/app/(main)/api/organization/members/route'

const mockGetServerSession = getServerSession as jest.MockedFunction<typeof getServerSession>

// Create a minimal mock request object
const createMockRequest = () => ({
    url: 'http://localhost:3000/api/organization/members',
    nextUrl: new URL('http://localhost:3000/api/organization/members'),
}) as any

const mockRole = {
    id: 'role-1',
    name: 'Developer',
    permissions: [{ id: 'perm-1', name: 'read', resource: 'threads' }]
}

const mockUsageLog = {
    cost: 10.50,
    totalTokens: 1500,
    timestamp: new Date('2024-01-15')
}

const mockMemberUser = {
    id: 'member-1',
    email: 'member@example.com',
    name: 'Team Member',
    role: 'USER',
    departmentId: null,
    jobTitle: 'Developer',
    lastActiveAt: new Date('2024-01-10'),
    createdAt: new Date('2024-01-01'),
    invitedBy: 'test-user-1',
    acceptedAt: new Date('2024-01-02'),
    twoFactorEnabled: false,
    roles: [mockRole],
    usageLogs: [mockUsageLog]
}

const mockOrgMember = {
    userId: 'member-1',
    organizationId: 'test-org-1',
    role: 'USER',
    isActive: true,
    invitedBy: 'test-user-1',
    joinedAt: new Date('2024-01-02'),
    user: mockMemberUser
}

describe('GET /api/organization/members', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    describe('Authentication', () => {
        it('should return 401 for unauthenticated requests', async () => {
            mockGetServerSession.mockResolvedValue(null)

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(401)
            expect(data.error).toBe('Unauthorized')
        })

        it('should return 401 when session has no email', async () => {
            mockGetServerSession.mockResolvedValue({ user: {} } as any)

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(401)
            expect(data.error).toBe('Unauthorized')
        })
    })

    describe('Authorization', () => {
        it('should return 404 if user has no organization', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organization: null,
            })

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(404)
            expect(data.error).toBe('No organization found')
        })

        it('should allow access for USER role', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'USER',
                organizationId: 'test-org-1',
                organization: mockOrganization,
            })

            mockPrisma.invitation.findMany.mockResolvedValue([])
            mockPrisma.organizationMember.findMany.mockResolvedValue([])
            mockPrisma.user.findMany.mockResolvedValue([])

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.members).toEqual([])
        })

        it('should allow access for ADMIN role', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'ADMIN',
                organizationId: 'test-org-1',
                organization: mockOrganization,
            })

            mockPrisma.invitation.findMany.mockResolvedValue([])
            mockPrisma.organizationMember.findMany.mockResolvedValue([])
            mockPrisma.user.findMany.mockResolvedValue([])

            const response = await GET(createMockRequest())

            expect(response.status).toBe(200)
        })
    })

    describe('Success Cases', () => {
        it('should return members from OrganizationMember table', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'ADMIN',
                organizationId: 'test-org-1',
                organization: mockOrganization,
            })

            mockPrisma.invitation.findMany.mockResolvedValue([])
            mockPrisma.organizationMember.findMany.mockResolvedValue([mockOrgMember])
            mockPrisma.user.findMany.mockResolvedValue([])

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.members).toHaveLength(1)
            expect(data.members[0]).toMatchObject({
                id: 'member-1',
                email: 'member@example.com',
                name: 'Team Member',
                role: 'USER',
            })
        })

        it('should include usage stats for members', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'ADMIN',
                organizationId: 'test-org-1',
                organization: mockOrganization,
            })

            mockPrisma.invitation.findMany.mockResolvedValue([])
            mockPrisma.organizationMember.findMany.mockResolvedValue([mockOrgMember])
            mockPrisma.user.findMany.mockResolvedValue([])

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.members[0].usage).toMatchObject({
                totalCost: 10.50,
                totalTokens: 1500,
            })
        })

        it('should include custom roles in response', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'ADMIN',
                organizationId: 'test-org-1',
                organization: mockOrganization,
            })

            mockPrisma.invitation.findMany.mockResolvedValue([])
            mockPrisma.organizationMember.findMany.mockResolvedValue([mockOrgMember])
            mockPrisma.user.findMany.mockResolvedValue([])

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.members[0].roles).toHaveLength(1)
            expect(data.members[0].roles[0].name).toBe('Developer')
        })

        it('should combine members from OrganizationMember and direct users', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            const directUser = {
                ...mockMemberUser,
                id: 'direct-user-1',
                email: 'direct@example.com',
                name: 'Direct User'
            }

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'ADMIN',
                organizationId: 'test-org-1',
                organization: mockOrganization,
            })

            mockPrisma.invitation.findMany.mockResolvedValue([])
            mockPrisma.organizationMember.findMany.mockResolvedValue([mockOrgMember])
            mockPrisma.user.findMany.mockResolvedValue([directUser])

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.members).toHaveLength(2)
        })

        it('should handle members with no usage logs', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            const memberNoUsage = {
                ...mockOrgMember,
                user: { ...mockMemberUser, usageLogs: [] }
            }

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'ADMIN',
                organizationId: 'test-org-1',
                organization: mockOrganization,
            })

            mockPrisma.invitation.findMany.mockResolvedValue([])
            mockPrisma.organizationMember.findMany.mockResolvedValue([memberNoUsage])
            mockPrisma.user.findMany.mockResolvedValue([])

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.members[0].usage).toMatchObject({
                totalCost: 0,
                totalTokens: 0,
                lastUsed: null
            })
        })
    })

    describe('Error Handling', () => {
        it('should return 500 on database error', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)
            mockPrisma.user.findUnique.mockRejectedValue(new Error('Database connection failed'))

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(500)
            expect(data.error).toBe('Failed to fetch members')
        })

        it('should return 500 on organization member query failure', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'ADMIN',
                organizationId: 'test-org-1',
                organization: mockOrganization,
            })

            mockPrisma.invitation.findMany.mockResolvedValue([])
            mockPrisma.organizationMember.findMany.mockRejectedValue(new Error('Query failed'))

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(500)
            expect(data.error).toBe('Failed to fetch members')
        })
    })
})
