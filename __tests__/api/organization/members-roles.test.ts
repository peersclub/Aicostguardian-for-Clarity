// API Route Test: /api/organization/members/[id]/roles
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
import { PUT } from '@/app/(main)/api/organization/members/[id]/roles/route'

const mockGetServerSession = getServerSession as jest.MockedFunction<typeof getServerSession>

// Create a minimal mock request object
const createMockRequest = (body: any) => ({
    url: 'http://localhost:3000/api/organization/members/test-member-1/roles',
    nextUrl: new URL('http://localhost:3000/api/organization/members/test-member-1/roles'),
    json: jest.fn().mockResolvedValue(body),
}) as any

const mockParams = { params: { id: 'test-member-1' } }

const mockRole = {
    id: 'role-1',
    name: 'Developer',
    organizationId: 'test-org-1',
}

const mockRole2 = {
    id: 'role-2',
    name: 'Manager',
    organizationId: 'test-org-1',
}

describe('PUT /api/organization/members/[id]/roles', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    describe('Authentication', () => {
        it('should return 401 for unauthenticated requests', async () => {
            mockGetServerSession.mockResolvedValue(null)

            const response = await PUT(createMockRequest({ roleIds: [] }), mockParams)
            const data = await response.json()

            expect(response.status).toBe(401)
            expect(data.error).toBe('Unauthorized')
        })

        it('should return 401 when session has no email', async () => {
            mockGetServerSession.mockResolvedValue({ user: {} } as any)

            const response = await PUT(createMockRequest({ roleIds: [] }), mockParams)
            const data = await response.json()

            expect(response.status).toBe(401)
            expect(data.error).toBe('Unauthorized')
        })
    })

    describe('Authorization', () => {
        it('should return 403 for non-admin users', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'USER',
                organizationId: 'test-org-1',
                organization: mockOrganization,
            })

            const response = await PUT(createMockRequest({ roleIds: ['role-1'] }), mockParams)
            const data = await response.json()

            expect(response.status).toBe(403)
            expect(data.error).toBe('Insufficient permissions')
        })

        it('should allow ADMIN role to update member roles', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'ADMIN',
                organizationId: 'test-org-1',
                organization: mockOrganization,
            })

            mockPrisma.role.findMany.mockResolvedValue([mockRole])
            mockPrisma.user.update.mockResolvedValue({})

            const response = await PUT(createMockRequest({ roleIds: ['role-1'] }), mockParams)
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.success).toBe(true)
        })

        it('should allow OWNER role to update member roles', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'OWNER',
                organizationId: 'test-org-1',
                organization: mockOrganization,
            })

            mockPrisma.role.findMany.mockResolvedValue([mockRole])
            mockPrisma.user.update.mockResolvedValue({})

            const response = await PUT(createMockRequest({ roleIds: ['role-1'] }), mockParams)
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.success).toBe(true)
        })

        it('should allow SUPER_ADMIN role to update member roles', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'SUPER_ADMIN',
                organizationId: 'test-org-1',
                organization: mockOrganization,
            })

            mockPrisma.role.findMany.mockResolvedValue([mockRole])
            mockPrisma.user.update.mockResolvedValue({})

            const response = await PUT(createMockRequest({ roleIds: ['role-1'] }), mockParams)
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.success).toBe(true)
        })
    })

    describe('Validation', () => {
        it('should return 404 if user has no organization', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'ADMIN',
                organizationId: null,
                organization: null,
            })

            const response = await PUT(createMockRequest({ roleIds: ['role-1'] }), mockParams)
            const data = await response.json()

            expect(response.status).toBe(404)
            expect(data.error).toBe('No organization found')
        })

        it('should return 400 if roleIds is not an array', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'ADMIN',
                organizationId: 'test-org-1',
                organization: mockOrganization,
            })

            const response = await PUT(createMockRequest({ roleIds: 'not-an-array' }), mockParams)
            const data = await response.json()

            expect(response.status).toBe(400)
            expect(data.error).toBe('Invalid format')
        })

        it('should return 400 if role IDs are invalid', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'ADMIN',
                organizationId: 'test-org-1',
                organization: mockOrganization,
            })

            // Return fewer roles than requested (some invalid)
            mockPrisma.role.findMany.mockResolvedValue([mockRole])

            const response = await PUT(
                createMockRequest({ roleIds: ['role-1', 'invalid-role-id'] }),
                mockParams
            )
            const data = await response.json()

            expect(response.status).toBe(400)
            expect(data.error).toBe('Invalid role IDs provided')
        })
    })

    describe('Success Cases', () => {
        it('should successfully assign multiple roles to a member', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'ADMIN',
                organizationId: 'test-org-1',
                organization: mockOrganization,
            })

            mockPrisma.role.findMany.mockResolvedValue([mockRole, mockRole2])
            mockPrisma.user.update.mockResolvedValue({})

            const response = await PUT(
                createMockRequest({ roleIds: ['role-1', 'role-2'] }),
                mockParams
            )
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.success).toBe(true)
            expect(mockPrisma.user.update).toHaveBeenCalledWith({
                where: { id: 'test-member-1' },
                data: {
                    roles: {
                        set: [{ id: 'role-1' }, { id: 'role-2' }]
                    }
                }
            })
        })

        it('should successfully remove all roles (empty array)', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'ADMIN',
                organizationId: 'test-org-1',
                organization: mockOrganization,
            })

            mockPrisma.role.findMany.mockResolvedValue([])
            mockPrisma.user.update.mockResolvedValue({})

            const response = await PUT(createMockRequest({ roleIds: [] }), mockParams)
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.success).toBe(true)
            expect(mockPrisma.user.update).toHaveBeenCalledWith({
                where: { id: 'test-member-1' },
                data: {
                    roles: {
                        set: []
                    }
                }
            })
        })
    })

    describe('Error Handling', () => {
        it('should return 500 on database error during user lookup', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)
            mockPrisma.user.findUnique.mockRejectedValue(new Error('Database connection failed'))

            const response = await PUT(createMockRequest({ roleIds: ['role-1'] }), mockParams)
            const data = await response.json()

            expect(response.status).toBe(500)
            expect(data.error).toBe('Failed to update roles')
        })

        it('should return 500 on database error during role update', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'ADMIN',
                organizationId: 'test-org-1',
                organization: mockOrganization,
            })

            mockPrisma.role.findMany.mockResolvedValue([mockRole])
            mockPrisma.user.update.mockRejectedValue(new Error('Failed to update'))

            const response = await PUT(createMockRequest({ roleIds: ['role-1'] }), mockParams)
            const data = await response.json()

            expect(response.status).toBe(500)
            expect(data.error).toBe('Failed to update roles')
        })
    })

    describe('Security', () => {
        it('should only accept roles belonging to the same organization', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'ADMIN',
                organizationId: 'test-org-1',
                organization: mockOrganization,
            })

            // Verify findMany is called with correct org constraint
            mockPrisma.role.findMany.mockResolvedValue([mockRole])

            await PUT(createMockRequest({ roleIds: ['role-1'] }), mockParams)

            expect(mockPrisma.role.findMany).toHaveBeenCalledWith({
                where: {
                    id: { in: ['role-1'] },
                    organizationId: 'test-org-1'
                }
            })
        })
    })
})
