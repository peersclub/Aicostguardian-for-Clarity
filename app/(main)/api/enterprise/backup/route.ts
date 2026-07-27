import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { backupService } from '@/lib/enterprise/backup.service'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: { organization: true }
    })

    if (!user?.organizationId) {
        return new NextResponse('Organization not found', { status: 404 })
    }

    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
        return new NextResponse('Forbidden', { status: 403 })
    }

    try {
        const backup = await backupService.createBackup(user.organizationId)
        return NextResponse.json(backup)
    } catch (error) {
        console.error('Backup request failed:', error)
        return new NextResponse('Internal Server Error', { status: 500 })
    }
}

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

    const backups = await backupService.listBackups(user.organizationId)
    return NextResponse.json(backups)
}
