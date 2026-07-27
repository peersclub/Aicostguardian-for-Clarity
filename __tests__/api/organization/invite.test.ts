// API Route Test: /api/organization/members/invite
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

// Mock next-auth/next
jest.mock('next-auth/next', () => ({
    getServerSession: jest.fn(),
}))

// Mock auth-config
jest.mock('@/lib/auth-config', () => ({
    authOptions: {},
}))

// Mock services
const mockOrganizationMemberService = {
    isMember: jest.fn(),
    addMember: jest.fn(),
}

jest.mock('@/lib/services/organization-member.service', () => ({
    organizationMemberService: mockOrganizationMemberService
}))

const mockEmailTemplatesService = {
    sendTeamInvitation: jest.fn(),
}

jest.mock('@/lib/email/email-templates.service', () => ({
    EmailTemplatesService: mockEmailTemplatesService
}))

const mockSlackIntegration = {
    sendSlackNotification: jest.fn(),
    formatInvitationMessage: jest.fn(),
}

jest.mock('@/lib/slack-integration', () => mockSlackIntegration)

// Mock crypto
jest.mock('crypto', () => ({
    randomBytes: jest.fn().mockReturnValue({
        toString: jest.fn().mockReturnValue('mock-token')
    })
}))

import { getServerSession } from 'next-auth/next'
import { POST } from '@/app/(main)/api/organization/members/invite/route'

const mockGetServerSession = getServerSession as jest.MockedFunction<typeof getServerSession>

// Create a minimal mock request object
const createMockRequest = (body: any) => ({
    json: jest.fn().mockResolvedValue(body),
}) as any

describe('POST /api/organization/members/invite', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        // Default happy path setup
        mockGetServerSession.mockResolvedValue(mockSession)

        mockPrisma.user.findUnique.mockResolvedValue({
            ...mockPrismaUser,
            role: 'ADMIN',
            organizationId: 'test-org-1',
            organization: {
                ...mockOrganization,
                maxUsers: 10
            }
        })

        mockPrisma.user.count.mockResolvedValue(5)
    })

    describe('Authentication & Authorization', () => {
        it('should return 401 for unauthenticated requests', async () => {
            mockGetServerSession.mockResolvedValue(null)

            const response = await POST(createMockRequest({ emails: ['test@example.com'] }))
            const data = await response.json()

            expect(response.status).toBe(401)
            expect(data.error).toBe('Unauthorized')
        })

        it('should return 404 if user has no organization', async () => {
            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organization: null
            })

            const response = await POST(createMockRequest({ emails: ['test@example.com'] }))
            const data = await response.json()

            expect(response.status).toBe(404)
            expect(data.error).toBe('No organization found')
        })

        it('should return 403 for insufficient permissions (USER role)', async () => {
            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'USER',
                organizationId: 'test-org-1',
                organization: mockOrganization
            })

            const response = await POST(createMockRequest({ emails: ['test@example.com'] }))
            const data = await response.json()

            expect(response.status).toBe(403)
            expect(data.error).toBe('Insufficient permissions')
        })
    })

    describe('Validation', () => {
        it('should return 400 for empty email list', async () => {
            const response = await POST(createMockRequest({ emails: [] }))
            const data = await response.json()

            expect(response.status).toBe(400)
            expect(data.error).toBe('Invalid email list')
        })

        it('should return 400 when organization limit is exceeded', async () => {
            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                role: 'ADMIN',
                organization: {
                    ...mockOrganization,
                    maxUsers: 5
                }
            })
            mockPrisma.user.count.mockResolvedValue(5) // Limit reached

            const response = await POST(createMockRequest({ emails: ['new@example.com'] }))
            const data = await response.json()

            expect(response.status).toBe(400)
            expect(data.error).toContain('Organization limit')
        })
    })

    describe('Invite Logic', () => {
        it('should skip duplicate invitations', async () => {
            const email = 'pending@example.com'
            // Mock existing invite
            mockPrisma.user.findUnique.mockResolvedValueOnce({
                ...mockPrismaUser,
                role: 'ADMIN',
                organization: mockOrganization
            }).mockResolvedValueOnce(null) // Invitee lookup

            mockPrisma.invitation.findFirst.mockResolvedValue({
                id: 'inv-1',
                email,
                organizationId: 'test-org-1',
                role: 'USER',
                token: 'token',
                expiresAt: new Date(),
                createdAt: new Date(),
                acceptedAt: null,
                departmentId: null
            })

            const response = await POST(createMockRequest({ emails: [email] }))
            const data = await response.json()

            expect(data.failed).toBe(1)
            expect(data.errors[0]).toContain('already has a pending invitation')
        })

        it('should create new invitation for non-existing user', async () => {
            const email = 'new@example.com'
            // 1. Admin lookup
            mockPrisma.user.findUnique.mockResolvedValueOnce({
                ...mockPrismaUser,
                role: 'ADMIN',
                organization: mockOrganization
            })
                // 2. Invitee lookup (does not exist)
                .mockResolvedValueOnce(null)

            // No existing invitation
            mockPrisma.invitation.findFirst.mockResolvedValue(null)

            // Create success
            mockPrisma.invitation.create.mockResolvedValue({
                id: 'new-inv-1',
                email,
                role: 'USER',
                organizationId: 'test-org-1',
                invitedBy: 'admin@example.com',
                token: 'mock-token',
                expiresAt: new Date(),
                createdAt: new Date(),
                acceptedAt: null,
                departmentId: null
            })

            const response = await POST(createMockRequest({ emails: [email] }))
            const data = await response.json()

            expect(data.success).toBe(1)
            expect(mockPrisma.invitation.create).toHaveBeenCalled()
            expect(mockEmailTemplatesService.sendTeamInvitation).toHaveBeenCalledWith(
                email,
                expect.objectContaining({ inviteUrl: expect.stringContaining('signup?token=mock-token') })
            )
        })

        it('should add existing user directly to organization', async () => {
            const email = 'existing@example.com'
            const existingUserId = 'existing-user-1'

            // 1. Admin lookup
            mockPrisma.user.findUnique.mockResolvedValueOnce({
                ...mockPrismaUser,
                role: 'ADMIN',
                organization: mockOrganization
            })
                // 2. Invitee lookup (exists)
                .mockResolvedValueOnce({
                    id: existingUserId,
                    email,
                    organizationId: null
                })

            // Not currently a member
            mockOrganizationMemberService.isMember.mockResolvedValue(false)
            mockOrganizationMemberService.addMember.mockResolvedValue({})

            const response = await POST(createMockRequest({ emails: [email] }))
            const data = await response.json()

            expect(data.success).toBe(1)
            expect(mockOrganizationMemberService.addMember).toHaveBeenCalledWith(expect.objectContaining({
                userId: existingUserId,
                organizationId: 'test-org-1'
            }))
            expect(mockEmailTemplatesService.sendTeamInvitation).toHaveBeenCalledWith(
                email,
                expect.objectContaining({ inviteUrl: expect.stringContaining('organization/switch') })
            )
        })

        it('should error if existing user is already a member', async () => {
            const email = 'member@example.com'

            // 1. Admin lookup
            mockPrisma.user.findUnique.mockResolvedValueOnce({
                ...mockPrismaUser,
                role: 'ADMIN',
                organization: mockOrganization
            })
                // 2. Invitee lookup (exists)
                .mockResolvedValueOnce({
                    id: 'member-1',
                    email
                })

            // IS a member
            mockOrganizationMemberService.isMember.mockResolvedValue(true)

            const response = await POST(createMockRequest({ emails: [email] }))
            const data = await response.json()

            expect(data.failed).toBe(1)
            expect(data.errors[0]).toContain('already a member')
        })
    })
})
