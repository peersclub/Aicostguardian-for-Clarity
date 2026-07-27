/**
 * Organization Member Service
 * Handles multi-organization membership operations
 */

import { prisma } from '@/lib/prisma'
import { UserRole } from '@prisma/client'

export interface OrganizationMemberInput {
    userId: string
    organizationId: string
    role?: UserRole
    invitedBy?: string
}

export interface OrganizationMembership {
    id: string
    userId: string
    organizationId: string
    role: UserRole
    joinedAt: Date
    invitedBy: string | null
    isActive: boolean
    user?: {
        id: string
        email: string
        name: string | null
        image: string | null
    }
    organization?: {
        id: string
        name: string
        domain: string
    }
}

class OrganizationMemberService {
    private static instance: OrganizationMemberService

    private constructor() { }

    static getInstance(): OrganizationMemberService {
        if (!OrganizationMemberService.instance) {
            OrganizationMemberService.instance = new OrganizationMemberService()
        }
        return OrganizationMemberService.instance
    }

    /**
     * Add a user to an organization
     * Handles both new and existing users
     */
    async addMember(input: OrganizationMemberInput): Promise<OrganizationMembership> {
        const { userId, organizationId, role = 'USER', invitedBy } = input

        // Check if membership already exists
        const existing = await prisma.organizationMember.findUnique({
            where: {
                userId_organizationId: { userId, organizationId }
            }
        })

        if (existing) {
            // If inactive, reactivate it
            if (!existing.isActive) {
                return await prisma.organizationMember.update({
                    where: { id: existing.id },
                    data: { isActive: true, role }
                })
            }
            throw new Error('User is already a member of this organization')
        }

        // Create new membership
        const membership = await prisma.organizationMember.create({
            data: {
                userId,
                organizationId,
                role,
                invitedBy,
                isActive: true
            }
        })

        return membership
    }

    /**
     * Remove a user from an organization (soft delete)
     */
    async removeMember(userId: string, organizationId: string): Promise<boolean> {
        const membership = await prisma.organizationMember.findUnique({
            where: {
                userId_organizationId: { userId, organizationId }
            }
        })

        if (!membership) {
            return false
        }

        // Soft delete by setting isActive to false
        await prisma.organizationMember.update({
            where: { id: membership.id },
            data: { isActive: false }
        })

        // If this was the user's primary org, clear it
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { primaryOrganizationId: true }
        })

        if (user?.primaryOrganizationId === organizationId) {
            // Find another active org to set as primary
            const anotherOrg = await prisma.organizationMember.findFirst({
                where: { userId, isActive: true, organizationId: { not: organizationId } }
            })

            await prisma.user.update({
                where: { id: userId },
                data: { primaryOrganizationId: anotherOrg?.organizationId || null }
            })
        }

        return true
    }

    /**
     * Get all organizations for a user
     */
    async getUserOrganizations(userId: string): Promise<OrganizationMembership[]> {
        return await prisma.organizationMember.findMany({
            where: { userId, isActive: true },
            include: {
                organization: {
                    select: {
                        id: true,
                        name: true,
                        domain: true
                    }
                }
            },
            orderBy: { joinedAt: 'asc' }
        })
    }

    /**
     * Get all members of an organization
     */
    async getOrganizationMembers(organizationId: string): Promise<OrganizationMembership[]> {
        return await prisma.organizationMember.findMany({
            where: { organizationId, isActive: true },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        name: true,
                        image: true
                    }
                }
            },
            orderBy: { joinedAt: 'asc' }
        })
    }

    /**
     * Update member role in a specific organization
     */
    async updateMemberRole(
        userId: string,
        organizationId: string,
        role: UserRole
    ): Promise<OrganizationMembership> {
        const membership = await prisma.organizationMember.findUnique({
            where: {
                userId_organizationId: { userId, organizationId }
            }
        })

        if (!membership) {
            throw new Error('User is not a member of this organization')
        }

        return await prisma.organizationMember.update({
            where: { id: membership.id },
            data: { role }
        })
    }

    /**
     * Check if user is a member of an organization
     */
    async isMember(userId: string, organizationId: string): Promise<boolean> {
        const membership = await prisma.organizationMember.findUnique({
            where: {
                userId_organizationId: { userId, organizationId }
            }
        })

        return !!membership?.isActive
    }

    /**
     * Get member's role in a specific organization
     */
    async getMemberRole(userId: string, organizationId: string): Promise<UserRole | null> {
        const membership = await prisma.organizationMember.findUnique({
            where: {
                userId_organizationId: { userId, organizationId }
            }
        })

        return membership?.isActive ? membership.role : null
    }

    /**
     * Set user's primary organization
     */
    async setPrimaryOrganization(userId: string, organizationId: string): Promise<void> {
        // Verify user is a member
        const isMember = await this.isMember(userId, organizationId)
        if (!isMember) {
            throw new Error('User is not a member of this organization')
        }

        await prisma.user.update({
            where: { id: userId },
            data: { primaryOrganizationId: organizationId }
        })
    }

    /**
     * Get member count for an organization
     */
    async getMemberCount(organizationId: string): Promise<number> {
        return await prisma.organizationMember.count({
            where: { organizationId, isActive: true }
        })
    }
}

// Export singleton instance
export const organizationMemberService = OrganizationMemberService.getInstance()
