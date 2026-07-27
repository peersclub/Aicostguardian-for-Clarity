import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'
import crypto from 'crypto'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

// POST - Send invitations
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user and their organization
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { organization: true }
    })

    if (!user?.organization) {
      return NextResponse.json({ error: 'No organization found' }, { status: 404 })
    }

    // Check permissions - only admins and managers can invite
    if (!['SUPER_ADMIN', 'ADMIN', 'MANAGER'].includes(user.role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }

    const body = await req.json()
    const { emails, role } = body

    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return NextResponse.json({ error: 'Invalid email list' }, { status: 400 })
    }

    // Check organization limits
    if (user.organization.maxUsers) {
      const currentUserCount = await prisma.user.count({
        where: { organizationId: user.organizationId }
      })

      if (currentUserCount + emails.length > user.organization.maxUsers) {
        return NextResponse.json(
          { error: `Organization limit of ${user.organization.maxUsers} users would be exceeded` },
          { status: 400 }
        )
      }
    }

    const invitations = []
    const errors = []

    for (const email of emails) {
      try {
        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
          where: { email }
        })

        if (existingUser) {
          // Import the organization member service
          const { organizationMemberService } = await import('@/lib/services/organization-member.service')

          // Check if already a member of THIS organization
          const isMember = await organizationMemberService.isMember(existingUser.id, user.organizationId!)

          if (isMember) {
            errors.push(`${email} is already a member of this organization`)
            continue
          }

          // Add existing user to this organization
          try {
            await organizationMemberService.addMember({
              userId: existingUser.id,
              organizationId: user.organizationId!,
              role: role || 'USER',
              invitedBy: user.email
            })

            // Assign department if provided
            if (body.departmentId) {
              await prisma.user.update({
                where: { id: existingUser.id },
                data: { departmentId: body.departmentId }
              })
            }

            // Also update the legacy organizationId if user doesn't have one
            // This maintains backward compatibility
            if (!existingUser.organizationId) {
              await prisma.user.update({
                where: { id: existingUser.id },
                data: { organizationId: user.organizationId }
              })
            }

            invitations.push({
              id: `existing-${existingUser.id}`,
              email,
              status: 'added_existing',
              message: `${email} was added to the organization (existing user)`
            })

            // Send notification to the user about being added
            const { EmailTemplatesService } = await import('@/lib/email/email-templates.service')
            await EmailTemplatesService.sendTeamInvitation(email, {
              inviterName: user.name || user.email || 'Admin',
              organizationName: user.organization.name,
              role: role || 'USER',
              inviteUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'https://aicostguardian.com'}/organization/switch`,
              expiresIn: 'N/A - You have been added directly'
            })

            continue
          } catch (memberError) {
            console.error(`Failed to add existing user ${email}:`, memberError)
            errors.push(`Failed to add ${email} to organization`)
            continue
          }
        }

        // Check if invitation already exists
        const existingInvite = await prisma.invitation.findFirst({
          where: {
            email,
            organizationId: user.organizationId!,
            acceptedAt: null
          }
        })

        if (existingInvite) {
          errors.push(`${email} already has a pending invitation`)
          continue
        }

        // Create invitation
        const token = crypto.randomBytes(32).toString('hex')
        const invitation = await prisma.invitation.create({
          data: {
            email,
            role: role || 'USER',
            organizationId: user.organizationId!,
            invitedBy: user.email,
            token,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
            departmentId: body.departmentId || null
          }
        })

        invitations.push(invitation)

        // Send Slack notification
        if (user.organizationId) {
          const { sendSlackNotification, formatInvitationMessage } = await import('@/lib/slack-integration')
          const message = formatInvitationMessage(
            user.name || user.email,
            email,
            role || 'USER',
            user.organization.name
          )
          await sendSlackNotification(user.organizationId, message)
        }

        // Send invitation email
        const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://aicostguardian.com'}/auth/signup?token=${token}`

        // Import dynamically to avoid circular dependencies if any
        const { EmailTemplatesService } = await import('@/lib/email/email-templates.service')

        await EmailTemplatesService.sendTeamInvitation(email, {
          inviterName: user.name || user.email || 'Admin',
          organizationName: user.organization.name,
          role: role || 'USER',
          inviteUrl,
          expiresIn: '7 days'
        })
      } catch (error) {
        console.error(`Failed to invite ${email}:`, error)
        errors.push(`Failed to invite ${email}`)
      }
    }

    return NextResponse.json({
      invitations,
      errors,
      success: invitations.length,
      failed: errors.length
    })
  } catch (error) {
    console.error('Failed to send invitations:', error)
    return NextResponse.json(
      { error: 'Failed to send invitations' },
      { status: 500 }
    )
  }
}