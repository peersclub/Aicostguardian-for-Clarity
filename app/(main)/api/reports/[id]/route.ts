import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// GET /api/reports/[id] - Get single report
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions) as any
        if (!session?.user?.organizationId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const report = await prisma.report.findFirst({
            where: {
                id: params.id,
                organizationId: session.user.organizationId
            },
            include: {
                user: { select: { name: true, email: true } }
            }
        })

        if (!report) {
            return NextResponse.json({ error: 'Report not found' }, { status: 404 })
        }

        return NextResponse.json({ report })
    } catch (error) {
        console.error('Error fetching report:', error)
        return NextResponse.json({ error: 'Failed to fetch report' }, { status: 500 })
    }
}

// DELETE /api/reports/[id] - Delete a report
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions) as any
        if (!session?.user?.organizationId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Check report exists and belongs to org
        const report = await prisma.report.findFirst({
            where: {
                id: params.id,
                organizationId: session.user.organizationId
            }
        })

        if (!report) {
            return NextResponse.json({ error: 'Report not found' }, { status: 404 })
        }

        // Delete the report
        await prisma.report.delete({
            where: { id: params.id }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error deleting report:', error)
        return NextResponse.json({ error: 'Failed to delete report' }, { status: 500 })
    }
}
