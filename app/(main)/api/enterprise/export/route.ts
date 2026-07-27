import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { exportService } from '@/lib/enterprise/export.service'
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

    // Only admins can export organization data
    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
        return new NextResponse('Forbidden', { status: 403 })
    }

    const { format } = await req.json()

    try {
        const request = await exportService.createExportRequest(user.organizationId, user.id, format)

        // Trigger async processing
        exportService.processExport(request.id).catch(console.error)

        return NextResponse.json(request)
    } catch (error) {
        console.error('Export request failed:', error)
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

    // Allow all members to see exports? Or only admins?
    // Let's allow admins only for now to be safe.
    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
        return new NextResponse('Forbidden', { status: 403 })
    }

    const exports = await prisma.exportRequest.findMany({
        where: { organizationId: user.organizationId },
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { name: true, email: true } } }
    })

    return NextResponse.json(exports)
}
