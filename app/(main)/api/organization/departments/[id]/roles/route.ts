import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// GET - Get roles assigned to a department
export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const departmentId = params.id

        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        })

        if (!user?.organizationId) {
            return NextResponse.json({ error: 'No organization found' }, { status: 404 })
        }

        // Verify department belongs to user's organization
        const department = await prisma.department.findFirst({
            where: {
                id: departmentId,
                organizationId: user.organizationId
            },
            include: {
                roles: {
                    include: {
                        permissions: true
                    }
                }
            }
        })

        if (!department) {
            return NextResponse.json({ error: 'Department not found' }, { status: 404 })
        }

        return NextResponse.json({
            departmentId: department.id,
            departmentName: department.name,
            roles: department.roles
        })
    } catch (error) {
        console.error('Failed to fetch department roles:', error)
        return NextResponse.json({ error: 'Failed to fetch department roles' }, { status: 500 })
    }
}

// PUT - Update roles assigned to a department
export async function PUT(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const departmentId = params.id

        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        })

        if (!user?.organizationId) {
            return NextResponse.json({ error: 'No organization found' }, { status: 404 })
        }

        // Only admins can assign roles to departments
        if (!['SUPER_ADMIN', 'OWNER', 'ADMIN'].includes(user.role)) {
            return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
        }

        const body = await req.json()
        const { roleIds } = body

        if (!Array.isArray(roleIds)) {
            return NextResponse.json({ error: 'roleIds must be an array' }, { status: 400 })
        }

        // Verify department belongs to user's organization
        const department = await prisma.department.findFirst({
            where: {
                id: departmentId,
                organizationId: user.organizationId
            }
        })

        if (!department) {
            return NextResponse.json({ error: 'Department not found' }, { status: 404 })
        }

        // Verify all roles belong to the organization
        const validRoles = await prisma.role.findMany({
            where: {
                id: { in: roleIds },
                organizationId: user.organizationId
            }
        })

        if (validRoles.length !== roleIds.length) {
            return NextResponse.json({ error: 'Invalid role IDs provided' }, { status: 400 })
        }

        // Update department roles
        const updatedDepartment = await prisma.department.update({
            where: { id: departmentId },
            data: {
                roles: {
                    set: roleIds.map((id: string) => ({ id }))
                }
            },
            include: {
                roles: {
                    include: {
                        permissions: true
                    }
                }
            }
        })

        return NextResponse.json({
            success: true,
            departmentId: updatedDepartment.id,
            departmentName: updatedDepartment.name,
            roles: updatedDepartment.roles
        })
    } catch (error) {
        console.error('Failed to update department roles:', error)
        return NextResponse.json({ error: 'Failed to update department roles' }, { status: 500 })
    }
}
