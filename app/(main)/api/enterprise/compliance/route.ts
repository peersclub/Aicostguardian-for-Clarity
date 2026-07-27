import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { retentionService } from '@/lib/enterprise/retention.service'
import { auditService } from '@/lib/enterprise/audit.service'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    const user = await prisma.user.findUnique({
        where: { email: session.user.email }
    })

    if (!user?.organizationId) {
        return new NextResponse('Organization not found', { status: 404 })
    }

    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
        return new NextResponse('Forbidden', { status: 403 })
    }

    const policy = await retentionService.getPolicy(user.organizationId)
    return NextResponse.json(policy || { messagesDays: 365, logsDays: 90, backupsDays: 30 })
}

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    const user = await prisma.user.findUnique({
        where: { email: session.user.email }
    })

    if (!user?.organizationId) {
        return new NextResponse('Organization not found', { status: 404 })
    }

    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
        return new NextResponse('Forbidden', { status: 403 })
    }

    const body = await req.json()
    const { messagesDays, logsDays, backupsDays } = body

    try {
        const policy = await retentionService.updatePolicy(user.organizationId, {
            messagesDays,
            logsDays,
            backupsDays
        })
        return NextResponse.json(policy)
    } catch (error) {
        console.error('Update policy failed:', error)
        return new NextResponse('Internal Server Error', { status: 500 })
    }
}
