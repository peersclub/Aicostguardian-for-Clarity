import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

// GET - Fetch pending invitations for the current user (from other orgs)
export async function GET(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions)

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Find all pending invitations for this email (excluding current org)
        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        })

        const invitations = await prisma.invitation.findMany({
            where: {
                email: session.user.email,
                acceptedAt: null,
                expiresAt: { gt: new Date() }, // Not expired
                // Exclude invitations from current org
                ...(user?.organizationId ? { organizationId: { not: user.organizationId } } : {})
            },
            include: {
                organization: {
                    select: {
                        id: true,
                        name: true,
                        domain: true,
                        subscription: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        })

        return NextResponse.json({
            invitations: invitations.map(inv => ({
                id: inv.id,
                organizationId: inv.organizationId,
                organizationName: inv.organization.name,
                organizationDomain: inv.organization.domain,
                role: inv.role,
                invitedBy: inv.invitedBy,
                createdAt: inv.createdAt,
                expiresAt: inv.expiresAt
            }))
        })
    } catch (error) {
        console.error('Failed to fetch pending invitations:', error)
        return NextResponse.json(
            { error: 'Failed to fetch pending invitations' },
            { status: 500 }
        )
    }
}

// POST - Accept a pending invitation (switch organization)
export async function POST(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions)

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await req.json()
        const { invitationId } = body

        if (!invitationId) {
            return NextResponse.json({ error: 'Invitation ID required' }, { status: 400 })
        }

        // Find the invitation
        const invitation = await prisma.invitation.findUnique({
            where: { id: invitationId },
            include: { organization: true }
        })

        if (!invitation) {
            return NextResponse.json({ error: 'Invitation not found' }, { status: 404 })
        }

        if (invitation.email !== session.user.email) {
            return NextResponse.json({ error: 'This invitation is not for you' }, { status: 403 })
        }

        if (invitation.acceptedAt) {
            return NextResponse.json({ error: 'Invitation already accepted' }, { status: 400 })
        }

        if (invitation.expiresAt < new Date()) {
            return NextResponse.json({ error: 'Invitation has expired' }, { status: 400 })
        }

        // Find the user
        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        })

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 })
        }

        // Update user's organization and role
        await prisma.user.update({
            where: { id: user.id },
            data: {
                organizationId: invitation.organizationId,
                role: invitation.role as any || 'USER',
                company: invitation.organization.name
            }
        })

        // Mark invitation as accepted
        await prisma.invitation.update({
            where: { id: invitationId },
            data: { acceptedAt: new Date() }
        })

        return NextResponse.json({
            success: true,
            message: `You have joined ${invitation.organization.name}`,
            organization: {
                id: invitation.organizationId,
                name: invitation.organization.name
            }
        })
    } catch (error) {
        console.error('Failed to accept invitation:', error)
        return NextResponse.json(
            { error: 'Failed to accept invitation' },
            { status: 500 }
        )
    }
}
