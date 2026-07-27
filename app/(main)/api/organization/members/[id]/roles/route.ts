import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// PUT - Update a member's custom roles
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

        // Only Admins can set roles
        if (!['SUPER_ADMIN', 'OWNER', 'ADMIN'].includes(currentUser.role)) {
            return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
        }

        const body = await req.json()
        const { roleIds } = body // Array of Role IDs

        if (!Array.isArray(roleIds)) {
            return NextResponse.json({ error: 'Invalid format' }, { status: 400 })
        }

        // Update user roles
        // We replace all roles.

        // First, verify these roles belong to the org (security check)
        const validRoles = await prisma.role.findMany({
            where: {
                id: { in: roleIds },
                organizationId: currentUser.organizationId
            }
        })

        if (validRoles.length !== roleIds.length) {
            // Some IDs were invalid or belong to other orgs
            // We'll just use the valid ones or throw error. strict is better.
            return NextResponse.json({ error: 'Invalid role IDs provided' }, { status: 400 })
        }

        // Update: set relations
        await prisma.user.update({
            where: { id: targetUserId },
            data: {
                roles: {
                    set: roleIds.map(id => ({ id }))
                }
            }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Failed to update member roles:', error)
        return NextResponse.json({ error: 'Failed to update roles' }, { status: 500 })
    }
}
