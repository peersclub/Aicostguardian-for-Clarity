import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

// GET - Fetch organization members
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user and their organization
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { organization: true }
    })

    if (!user?.organization) {
      return NextResponse.json({ error: 'No organization found' }, { status: 404 })
    }

    // Check permissions
    if (!['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'USER'].includes(user.role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }

    // 1. Find all accepted invitations for this org to identify "shadow members"
    // (Users who accepted an invite but are currently active in another context)
    const acceptedInvitations = await prisma.invitation.findMany({
      where: {
        organizationId: user.organizationId!,
        acceptedAt: { not: null }
      },
      select: { email: true }
    })

    const invitedEmails = acceptedInvitations.map(inv => inv.email)

    // 2. Fetch members from OrganizationMember table (supports multi-org)
    const orgMembers = await prisma.organizationMember.findMany({
      where: {
        organizationId: user.organization.id,
        isActive: true
      },
      include: {
        user: {
          include: {
            roles: {
              include: {
                permissions: true
              }
            },
            usageLogs: {
              where: {
                organizationId: user.organization.id // Only usage for this org
              },
              select: {
                cost: true,
                totalTokens: true,
                timestamp: true
              },
              orderBy: { timestamp: 'desc' }
            }
          }
        }
      }
    })

    // Also fetch users directly in org (legacy support) who might not be in OrganizationMember yet
    const directMembers = await prisma.user.findMany({
      where: {
        organizationId: user.organization.id,
        id: { notIn: orgMembers.map(m => m.userId) } // Exclude already fetched
      },
      include: {
        roles: {
          include: {
            permissions: true
          }
        },
        usageLogs: {
          where: {
            organizationId: user.organization.id
          },
          select: {
            cost: true,
            totalTokens: true,
            timestamp: true
          },
          orderBy: { timestamp: 'desc' }
        }
      }
    })

    // Combine both sources
    const allMembers = [
      ...orgMembers.map(m => ({ ...m.user, memberRole: m.role, invitedBy: m.invitedBy, joinedAt: m.joinedAt })),
      ...directMembers
    ]

    // Calculate usage stats for each member
    const membersWithStats = allMembers.map(member => {
      const totalCost = member.usageLogs.reduce((sum, log) => sum + log.cost, 0)
      const totalTokens = member.usageLogs.reduce((sum, log) => sum + log.totalTokens, 0)
      const lastUsed = member.usageLogs.length > 0
        ? member.usageLogs[0].timestamp
        : null

      return {
        id: member.id,
        email: member.email,
        name: member.name,
        role: (member as any).memberRole || member.role, // Use org-specific role if available
        roles: member.roles, // Custom roles
        departmentId: member.departmentId,
        jobTitle: member.jobTitle,
        lastActiveAt: member.lastActiveAt,
        createdAt: member.createdAt,
        invitedBy: (member as any).invitedBy || member.invitedBy,
        acceptedAt: (member as any).joinedAt || member.acceptedAt,
        twoFactorEnabled: (member as any).twoFactorEnabled ?? false,
        usage: {
          totalCost,
          totalTokens,
          lastUsed
        }
      }
    })

    return NextResponse.json({ members: membersWithStats })
  } catch (error) {
    console.error('Failed to fetch members:', error)
    return NextResponse.json(
      { error: 'Failed to fetch members' },
      { status: 500 }
    )
  }
}