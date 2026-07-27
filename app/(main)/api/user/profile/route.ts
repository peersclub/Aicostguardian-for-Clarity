import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { prisma } from '@/lib/prisma'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as any

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get user with organization and API keys
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: {
        organization: true,
        apiKeys: {
          select: {
            id: true,
            provider: true,
            isActive: true,
          }
        },
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Check if user has at least one active API key
    const hasApiKeys = user.apiKeys && user.apiKeys.some(key => key.isActive)

    // Get today's usage (with error handling)
    let dailyUsed = 0
    let monthlyUsed = 0

    try {
      const dailyUsage = await prisma.usageLog.aggregate({
        where: {
          userId: user.id,
          timestamp: {
            gte: new Date(new Date().setHours(0, 0, 0, 0))
          }
        },
        _sum: {
          cost: true,
        }
      })
      dailyUsed = dailyUsage._sum.cost || 0

      // Get monthly usage
      const monthlyUsage = await prisma.usageLog.aggregate({
        where: {
          userId: user.id,
          timestamp: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          }
        },
        _sum: {
          cost: true,
        }
      })
      monthlyUsed = monthlyUsage._sum.cost || 0
    } catch (usageError) {
      console.error('Error fetching usage data (non-critical):', usageError)
      // Continue with default values
    }

    // Get user's limits from organization settings
    const dailyLimit = 100 // Default daily limit (can be configured per user later)
    const monthlyLimit = user.organization?.spendLimit || 3000

    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      hasApiKeys,
      subscription: user.organization?.subscription || 'FREE',
      limits: {
        dailyUsed,
        dailyLimit,
        monthlyUsed,
        monthlyLimit,
      }
    })
  } catch (error) {
    console.error('Error fetching user profile:', error)
    // Log detailed error information for debugging
    if (error instanceof Error) {
      console.error('Error name:', error.name)
      console.error('Error message:', error.message)
      console.error('Error stack:', error.stack)
    }
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
      },
      { status: 500 }
    )
  }
}
