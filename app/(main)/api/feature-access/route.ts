import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import { featureAccessService } from '@/lib/services/feature-access.service'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// GET - Check if current user can access a feature
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { searchParams } = new URL(request.url)
        const feature = searchParams.get('feature')

        if (!feature) {
            return NextResponse.json({ error: 'Feature parameter required' }, { status: 400 })
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        })

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 })
        }

        const access = await featureAccessService.canAccess(user.id, feature)

        return NextResponse.json({
            feature,
            ...access
        })
    } catch (error) {
        console.error('Error checking feature access:', error)
        return NextResponse.json({ error: 'Failed to check access' }, { status: 500 })
    }
}

// POST - Get all accessible features for current user
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        })

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 })
        }

        const accessibleFeatures = await featureAccessService.getAccessibleFeatures(user.id)

        return NextResponse.json({
            features: accessibleFeatures
        })
    } catch (error) {
        console.error('Error getting accessible features:', error)
        return NextResponse.json({ error: 'Failed to get features' }, { status: 500 })
    }
}
