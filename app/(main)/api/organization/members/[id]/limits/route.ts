import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'
import { usageLimitService } from '@/lib/services/usage-limit.service'

export const dynamic = 'force-dynamic'

// GET - Fetch limits for a member
export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const targetUserId = params.id
        const currentUserEmail = session.user.email

        // Get current user to check permissions and org
        const currentUser = await prisma.user.findUnique({
            where: { email: currentUserEmail },
            include: { organization: true }
        })

        if (!currentUser?.organizationId) {
            return NextResponse.json({ error: 'No organization found' }, { status: 404 })
        }

        // Check if permissions (Admin/Manager)
        // Users can view their own limits? Maybe. But usually Admin view.
        const isSelf = currentUser.id === targetUserId
        if (!['SUPER_ADMIN', 'ADMIN', 'MANAGER'].includes(currentUser.role) && !isSelf) {
            return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
        }

        const data = await usageLimitService.getMemberLimits(targetUserId, currentUser.organizationId)
        return NextResponse.json(data)
    } catch (error) {
        console.error('Failed to fetch limits:', error)
        return NextResponse.json({ error: 'Failed to fetch limits' }, { status: 500 })
    }
}

// PUT - Update limits for a member
export async function PUT(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const targetUserId = params.id
        const currentUserEmail = session.user.email

        // Get current user to check permissions and org
        const currentUser = await prisma.user.findUnique({
            where: { email: currentUserEmail },
            include: { organization: true }
        })

        if (!currentUser?.organizationId) {
            return NextResponse.json({ error: 'No organization found' }, { status: 404 })
        }

        // Only Admins can set limits
        if (!['SUPER_ADMIN', 'ADMIN', 'MANAGER'].includes(currentUser.role)) {
            return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
        }

        const body = await req.json()
        const { dailyCostLimit, monthlyCostLimit } = body

        const result = await usageLimitService.updateMemberLimits(
            targetUserId,
            currentUser.organizationId,
            {
                dailyCostLimit: dailyCostLimit === '' ? null : Number(dailyCostLimit),
                monthlyCostLimit: monthlyCostLimit === '' ? null : Number(monthlyCostLimit),
            }
        )

        return NextResponse.json(result)
    } catch (error) {
        console.error('Failed to update limits:', error)
        return NextResponse.json({ error: 'Failed to update limits' }, { status: 500 })
    }
}
