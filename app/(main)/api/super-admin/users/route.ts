import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

/**
 * User Management API
 * Global user search and management for super admins
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is super admin
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { isSuperAdmin: true }
    })

    if (!user?.isSuperAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Get query parameters
    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''
    const organizationId = searchParams.get('organizationId')
    const role = searchParams.get('role')
    const status = searchParams.get('status') // 'active' | 'suspended'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    // Build where clause
    const where: any = {}

    // Search by email or name
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } }
      ]
    }

    // Filter by organization
    if (organizationId) {
      where.organizationId = organizationId
    }

    // Filter by role
    if (role) {
      where.role = role
    }

    // Note: We don't have a 'suspended' field in the User model
    // For now, we'll return all users and can add this field later if needed

    // Get total count for pagination
    const totalUsers = await prisma.user.count({ where })

    // Get users with pagination
    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
        role: true,
        company: true,
        jobTitle: true,
        createdAt: true,
        lastActiveAt: true,
        isSuperAdmin: true,
        organization: {
          select: {
            id: true,
            name: true,
            domain: true,
            subscription: true
          }
        },
        _count: {
          select: {
            usageLogs: true,
            apiKeys: true
          }
        }
      },
      orderBy: {
        [sortBy]: sortOrder
      },
      skip: (page - 1) * limit,
      take: limit
    })

    // Get AI usage for this month for each user
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)

    const userIds = users.map(u => u.id)
    const usageStats = await prisma.usageLog.groupBy({
      by: ['userId'],
      where: {
        userId: { in: userIds },
        timestamp: { gte: startOfMonth }
      },
      _sum: {
        cost: true,
        totalTokens: true
      },
      _count: {
        id: true
      }
    })

    // Create a map for quick lookup
    const usageMap = new Map(
      usageStats.map(stat => [
        stat.userId,
        {
          cost: stat._sum.cost || 0,
          tokens: stat._sum.totalTokens || 0,
          requests: stat._count.id
        }
      ])
    )

    // Combine data
    const enrichedUsers = users.map(user => {
      const usage = usageMap.get(user.id) || { cost: 0, tokens: 0, requests: 0 }

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.image,
        role: user.role,
        company: user.company,
        jobTitle: user.jobTitle,
        createdAt: user.createdAt.toISOString(),
        lastActiveAt: user.lastActiveAt?.toISOString() || null,
        isSuperAdmin: user.isSuperAdmin,
        organization: user.organization ? {
          id: user.organization.id,
          name: user.organization.name,
          domain: user.organization.domain,
          subscription: user.organization.subscription
        } : null,
        stats: {
          apiKeysCount: user._count.apiKeys,
          totalUsageLogs: user._count.usageLogs,
          aiCostThisMonth: parseFloat(usage.cost.toFixed(2)),
          aiRequestsThisMonth: usage.requests,
          tokensThisMonth: usage.tokens
        }
      }
    })

    return NextResponse.json({
      users: enrichedUsers,
      pagination: {
        page,
        limit,
        total: totalUsers,
        totalPages: Math.ceil(totalUsers / limit)
      }
    })

  } catch (error) {
    console.error('Failed to fetch users:', error)
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    )
  }
}
