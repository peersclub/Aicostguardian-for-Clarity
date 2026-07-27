import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

/**
 * Get User Details
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is super admin
    const adminUser = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { isSuperAdmin: true }
    })

    if (!adminUser?.isSuperAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const userId = params.id

    // Get detailed user information
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        organization: {
          select: {
            id: true,
            name: true,
            domain: true,
            subscription: true,
            isActive: true
          }
        },
        apiKeys: {
          select: {
            id: true,
            provider: true,
            isActive: true,
            createdAt: true,
            lastUsed: true
          }
        },
        _count: {
          select: {
            usageLogs: true,
            apiKeys: true,
            threads: true,
            messages: true
          }
        }
      }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Get usage statistics for last 30 days
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const recentUsage = await prisma.usageLog.aggregate({
      where: {
        userId: userId,
        timestamp: { gte: thirtyDaysAgo }
      },
      _sum: {
        cost: true,
        totalTokens: true,
        promptTokens: true,
        completionTokens: true
      },
      _count: {
        id: true
      }
    })

    // Get usage by provider
    const usageByProvider = await prisma.usageLog.groupBy({
      by: ['provider'],
      where: {
        userId: userId,
        timestamp: { gte: thirtyDaysAgo }
      },
      _sum: {
        cost: true,
        totalTokens: true
      },
      _count: {
        id: true
      }
    })

    // Get recent activity (last 10 usage logs)
    const recentActivity = await prisma.usageLog.findMany({
      where: { userId: userId },
      select: {
        id: true,
        provider: true,
        model: true,
        cost: true,
        totalTokens: true,
        timestamp: true
      },
      orderBy: { timestamp: 'desc' },
      take: 10
    })

    const response = {
      user: {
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
        organization: user.organization
      },
      apiKeys: user.apiKeys.map(key => ({
        ...key,
        createdAt: key.createdAt.toISOString(),
        lastUsedAt: key.lastUsed?.toISOString() || null
      })),
      stats: {
        totalApiKeys: user._count.apiKeys,
        totalUsageLogs: user._count.usageLogs,
        totalThreads: user._count.threads,
        totalMessages: user._count.messages,
        last30Days: {
          totalCost: parseFloat((recentUsage._sum.cost || 0).toFixed(2)),
          totalTokens: recentUsage._sum.totalTokens || 0,
          promptTokens: recentUsage._sum.promptTokens || 0,
          completionTokens: recentUsage._sum.completionTokens || 0,
          totalRequests: recentUsage._count.id
        },
        byProvider: usageByProvider.map(p => ({
          provider: p.provider,
          cost: parseFloat((p._sum.cost || 0).toFixed(2)),
          tokens: p._sum.totalTokens || 0,
          requests: p._count.id
        }))
      },
      recentActivity: recentActivity.map(activity => ({
        ...activity,
        timestamp: activity.timestamp.toISOString()
      }))
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Failed to fetch user details:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user details' },
      { status: 500 }
    )
  }
}

/**
 * Update User (suspend, change role, etc.)
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is super admin
    const adminUser = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { isSuperAdmin: true }
    })

    if (!adminUser?.isSuperAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const userId = params.id
    const body = await req.json()

    // Allowed fields to update
    const updateData: any = {}

    if (body.role !== undefined) {
      updateData.role = body.role
    }

    if (body.name !== undefined) {
      updateData.name = body.name
    }

    if (body.jobTitle !== undefined) {
      updateData.jobTitle = body.jobTitle
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        jobTitle: true
      }
    })

    // Log the action
    console.log(`[SUPER ADMIN] ${session.user.email} updated user ${userId}:`, updateData)

    return NextResponse.json({
      success: true,
      user: updatedUser
    })

  } catch (error) {
    console.error('Failed to update user:', error)
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    )
  }
}

/**
 * Delete User
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is super admin
    const adminUser = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { isSuperAdmin: true }
    })

    if (!adminUser?.isSuperAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const userId = params.id

    // Prevent deleting super admins
    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { isSuperAdmin: true, email: true }
    })

    if (targetUser?.isSuperAdmin) {
      return NextResponse.json(
        { error: 'Cannot delete super admin users' },
        { status: 403 }
      )
    }

    // Delete user (cascade will handle related records)
    await prisma.user.delete({
      where: { id: userId }
    })

    // Log the action
    console.log(`[SUPER ADMIN] ${session.user.email} deleted user ${userId} (${targetUser?.email})`)

    return NextResponse.json({
      success: true,
      message: 'User deleted successfully'
    })

  } catch (error) {
    console.error('Failed to delete user:', error)
    return NextResponse.json(
      { error: 'Failed to delete user' },
      { status: 500 }
    )
  }
}
