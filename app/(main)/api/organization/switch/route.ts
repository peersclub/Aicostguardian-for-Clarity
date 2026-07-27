import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

// GET - Fetch user's organization memberships
export async function GET(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions)

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            select: { id: true, organizationId: true }
        })

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 })
        }

        // Fetch all active memberships from OrganizationMember table
        const memberships = await prisma.organizationMember.findMany({
            where: {
                userId: user.id,
                isActive: true
            },
            include: {
                organization: {
                    select: {
                        id: true,
                        name: true,
                        domain: true
                    }
                }
            },
            orderBy: { joinedAt: 'asc' }
        })

        return NextResponse.json({
            memberships,
            currentOrganizationId: user.organizationId
        })
    } catch (error) {
        console.error('Failed to fetch memberships:', error)
        return NextResponse.json(
            { error: 'Failed to fetch memberships' },
            { status: 500 }
        )
    }
}

export async function POST(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions)

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await req.json()
        const { organizationId } = body

        if (!organizationId) {
            return NextResponse.json({ error: 'Organization ID required' }, { status: 400 })
        }

        // 1. Verify target membership using OrganizationMember
        const membership = await prisma.organizationMember.findUnique({
            where: {
                userId_organizationId: {
                    userId: session.user.id,
                    organizationId: organizationId
                }
            },
            include: {
                organization: true
            }
        })

        if (!membership || !membership.isActive) {
            // Fallback: Check if user is ALREADY in this organization context
            const currentUser = await prisma.user.findUnique({
                where: { email: session.user.email }
            })

            if (currentUser?.organizationId === organizationId) {
                return NextResponse.json({ success: true, message: 'Already in this organization' })
            }

            return NextResponse.json({ error: 'Membership not found or inactive' }, { status: 403 })
        }

        // 3. Perform the switch
        await prisma.user.update({
            where: { email: session.user.email },
            data: {
                organizationId: membership.organizationId,
                company: membership.organization.name,
                role: membership.role as any // Update global role to match or context role
            }
        })

        console.log(`🔄 User ${session.user.email} switched to ${membership.organization.name}`)

        return NextResponse.json({
            success: true,
            organization: {
                id: membership.organization.id,
                name: membership.organization.name,
                role: membership.role
            }
        })

    } catch (error) {
        console.error('Failed to switch organization:', error)
        return NextResponse.json(
            { error: 'Failed to switch organization' },
            { status: 500 }
        )
    }
}
