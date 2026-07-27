import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function PUT(
    req: NextRequest,
    { params }: { params: { roleId: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { roleId } = params

        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        })

        if (!user || !user.organizationId) {
            return NextResponse.json({ error: 'No organization found' }, { status: 404 })
        }

        if (!['SUPER_ADMIN', 'OWNER', 'ADMIN'].includes(user.role)) {
            return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
        }

        const body = await req.json()
        const { name, permissionIds } = body

        if (!name) {
            return NextResponse.json({ error: 'Role name is required' }, { status: 400 })
        }

        // Verify the role belongs to the user's organization
        const existingRole = await prisma.role.findFirst({
            where: {
                id: roleId,
                organizationId: user.organizationId
            }
        })

        if (!existingRole) {
            return NextResponse.json({ error: 'Role not found' }, { status: 404 })
        }

        const updatedRole = await prisma.role.update({
            where: { id: roleId },
            data: {
                name,
                permissions: {
                    set: permissionIds.map((id: string) => ({ id }))
                }
            },
            include: { permissions: true }
        })

        return NextResponse.json(updatedRole)
    } catch (error) {
        console.error('Failed to update role:', error)
        return NextResponse.json({ error: 'Failed to update role' }, { status: 500 })
    }
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: { roleId: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { roleId } = params

        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        })

        if (!user || !user.organizationId) {
            return NextResponse.json({ error: 'No organization found' }, { status: 404 })
        }

        if (!['SUPER_ADMIN', 'OWNER', 'ADMIN'].includes(user.role)) {
            return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
        }

        // Verify the role belongs to the user's organization
        const existingRole = await prisma.role.findFirst({
            where: {
                id: roleId,
                organizationId: user.organizationId
            },
            include: {
                users: true // Check if any users are assigned
            }
        })

        if (!existingRole) {
            return NextResponse.json({ error: 'Role not found' }, { status: 404 })
        }

        if (existingRole.users.length > 0) {
            return NextResponse.json({
                error: `Cannot delete role because it is assigned to ${existingRole.users.length} user(s). Please reassign them first.`
            }, { status: 400 })
        }

        await prisma.role.delete({
            where: { id: roleId }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Failed to delete role:', error)
        return NextResponse.json({ error: 'Failed to delete role' }, { status: 500 })
    }
}
