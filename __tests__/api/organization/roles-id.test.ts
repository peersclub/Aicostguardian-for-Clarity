// API Route Test: /api/organization/roles/[roleId]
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

import { getServerSession } from 'next-auth/next'
import { PUT, DELETE } from '@/app/(main)/api/organization/roles/[roleId]/route'

const mockGetServerSession = getServerSession as jest.MockedFunction<typeof getServerSession>

// Create a minimal mock request object
const createMockRequest = (body: any) => ({
    json: jest.fn().mockResolvedValue(body),
}) as any

const mockParams = { params: { roleId: 'role-1' } }

const mockRole = {
    id: 'role-1',
    name: 'Developer',
    organizationId: 'test-org-1',
    users: []
}

describe('Roles API', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    describe('PUT /api/organization/roles/[roleId]', () => {
        describe('Authentication & Authorization', () => {
            it('should return 401 for unauthenticated requests', async () => {
                mockGetServerSession.mockResolvedValue(null)
                const response = await PUT(createMockRequest({}), mockParams)
                const data = await response.json()
                expect(response.status).toBe(401)
                expect(data.error).toBe('Unauthorized')
            })

            it('should return 403 for non-admin users', async () => {
                mockGetServerSession.mockResolvedValue(mockSession)
                mockPrisma.user.findUnique.mockResolvedValue({
                    ...mockPrismaUser,
                    role: 'USER',
                    organizationId: 'test-org-1'
                })

                const response = await PUT(createMockRequest({}), mockParams)
                const data = await response.json()
                expect(response.status).toBe(403)
                expect(data.error).toBe('Insufficient permissions')
            })
        })

        describe('Role Updates', () => {
            beforeEach(() => {
                mockGetServerSession.mockResolvedValue(mockSession)
                mockPrisma.user.findUnique.mockResolvedValue({
                    ...mockPrismaUser,
                    role: 'ADMIN',
                    organizationId: 'test-org-1'
                })
            })

            it('should update role successfully', async () => {
                mockPrisma.role.findFirst.mockResolvedValue(mockRole)
                mockPrisma.role.update.mockResolvedValue({ ...mockRole, name: 'Updated Role' })

                const response = await PUT(createMockRequest({
                    name: 'Updated Role',
                    permissionIds: ['perm-1']
                }), mockParams)

                const data = await response.json()
                expect(response.status).toBe(200)
                expect(data.name).toBe('Updated Role')
                expect(mockPrisma.role.update).toHaveBeenCalledWith(expect.objectContaining({
                    where: { id: 'role-1' },
                    data: expect.objectContaining({
                        name: 'Updated Role',
                        permissions: { set: [{ id: 'perm-1' }] }
                    })
                }))
            })

            it('should return 404 if role does not belong to organization', async () => {
                mockPrisma.role.findFirst.mockResolvedValue(null) // Role not found in org

                const response = await PUT(createMockRequest({
                    name: 'Updated Role',
                    permissionIds: []
                }), mockParams)

                const data = await response.json()
                expect(response.status).toBe(404)
                expect(data.error).toBe('Role not found')
            })
        })
    })

    describe('DELETE /api/organization/roles/[roleId]', () => {
        describe('Authentication & Authorization', () => {
            it('should return 401 for unauthenticated requests', async () => {
                mockGetServerSession.mockResolvedValue(null)
                const response = await DELETE(createMockRequest({}), mockParams)
                expect(response.status).toBe(401)
            })
        })

        describe('Role Deletion', () => {
            beforeEach(() => {
                mockGetServerSession.mockResolvedValue(mockSession)
                mockPrisma.user.findUnique.mockResolvedValue({
                    ...mockPrismaUser,
                    role: 'ADMIN',
                    organizationId: 'test-org-1'
                })
            })

            it('should delete role successfully', async () => {
                mockPrisma.role.findFirst.mockResolvedValue(mockRole) // Role with 0 users
                mockPrisma.role.delete.mockResolvedValue(mockRole)

                const response = await DELETE(createMockRequest({}), mockParams)
                const data = await response.json()

                expect(response.status).toBe(200)
                expect(data.success).toBe(true)
                expect(mockPrisma.role.delete).toHaveBeenCalledWith({ where: { id: 'role-1' } })
            })

            it('should prevent deleting role assigned to users', async () => {
                mockPrisma.role.findFirst.mockResolvedValue({
                    ...mockRole,
                    users: [{ id: 'user-1' }]
                })

                const response = await DELETE(createMockRequest({}), mockParams)
                const data = await response.json()

                expect(response.status).toBe(400)
                expect(data.error).toMatch(/assigned to 1 user/)
                expect(mockPrisma.role.delete).not.toHaveBeenCalled()
            })

            it('should return 404 if role not found', async () => {
                mockPrisma.role.findFirst.mockResolvedValue(null)

                const response = await DELETE(createMockRequest({}), mockParams)
                expect(response.status).toBe(404)
            })
        })
    })
})
