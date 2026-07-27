import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// DELETE - Soft delete department
export async function DELETE(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        })

        if (!user?.organizationId) {
            return NextResponse.json({ error: 'No organization found' }, { status: 404 })
        }

        // Only admins
        if (!['SUPER_ADMIN', 'ADMIN'].includes(user.role)) {
            return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
        }

        await prisma.department.update({
            where: {
                id: params.id,
                organizationId: user.organizationId
            },
            data: { isActive: false }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Failed to delete department:', error)
        return NextResponse.json({ error: 'Failed to delete department' }, { status: 500 })
    }
}

// PUT - Update department
export async function PUT(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        })

        if (!user?.organizationId) {
            return NextResponse.json({ error: 'No organization found' }, { status: 404 })
        }

        // Only admins/managers
        if (!['SUPER_ADMIN', 'ADMIN', 'MANAGER'].includes(user.role)) {
            return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
        }

        const body = await req.json()
        const { name, description, color, managerId } = body

        const department = await prisma.department.update({
            where: {
                id: params.id,
                organizationId: user.organizationId
            },
            data: {
                name,
                description,
                color,
                managerId: managerId || null
            }
        })

        return NextResponse.json({ department })

    } catch (error) {
        console.error('Failed to update department:', error)
        return NextResponse.json({ error: 'Failed to update department' }, { status: 500 })
    }
}
