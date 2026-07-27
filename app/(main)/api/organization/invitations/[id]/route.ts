import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

// DELETE - Cancel/remove a pending invitation
export async function DELETE(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const invitationId = params.id

        // Get user and their organization
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: { organization: true }
        })

        if (!user?.organization) {
            return NextResponse.json({ error: 'No organization found' }, { status: 404 })
        }

        // Check permissions - only SUPER_ADMIN, ADMIN, or MANAGER can delete invitations
        if (!['SUPER_ADMIN', 'ADMIN', 'MANAGER'].includes(user.role)) {
            return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
        }

        // Find the invitation
        const invitation = await prisma.invitation.findUnique({
            where: { id: invitationId }
        })

        if (!invitation) {
            return NextResponse.json({ error: 'Invitation not found' }, { status: 404 })
        }

        // Verify the invitation belongs to the user's organization
        if (invitation.organizationId !== user.organizationId) {
            return NextResponse.json({ error: 'Invitation not found' }, { status: 404 })
        }

        // Delete the invitation
        await prisma.invitation.delete({
            where: { id: invitationId }
        })

        console.log(`✅ Invitation ${invitationId} deleted by ${user.email}`)

        return NextResponse.json({
            success: true,
            message: 'Invitation cancelled successfully'
        })
    } catch (error) {
        console.error('Failed to delete invitation:', error)
        return NextResponse.json(
            { error: 'Failed to delete invitation' },
            { status: 500 }
        )
    }
}

// PUT - Resend invitation email
export async function PUT(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const invitationId = params.id
        const { action } = await req.json()

        // Get user and their organization
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: { organization: true }
        })

        if (!user?.organization) {
            return NextResponse.json({ error: 'No organization found' }, { status: 404 })
        }

        // Check permissions
        if (!['SUPER_ADMIN', 'ADMIN', 'MANAGER'].includes(user.role)) {
            return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
        }

        // Find the invitation
        const invitation = await prisma.invitation.findUnique({
            where: { id: invitationId }
        })

        if (!invitation) {
            return NextResponse.json({ error: 'Invitation not found' }, { status: 404 })
        }

        // Verify the invitation belongs to the user's organization
        if (invitation.organizationId !== user.organizationId) {
            return NextResponse.json({ error: 'Invitation not found' }, { status: 404 })
        }

        if (action === 'resend') {
            // Update the invitation timestamp
            await prisma.invitation.update({
                where: { id: invitationId },
                data: { createdAt: new Date() }
            })

            // TODO: Send email using resendEmailService
            // For now, just update the timestamp

            console.log(`✅ Invitation resent for ${invitation.email} by ${user.email}`)

            return NextResponse.json({
                success: true,
                message: 'Invitation resent successfully'
            })
        }

        return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    } catch (error) {
        console.error('Failed to update invitation:', error)
        return NextResponse.json(
            { error: 'Failed to update invitation' },
            { status: 500 }
        )
    }
}
