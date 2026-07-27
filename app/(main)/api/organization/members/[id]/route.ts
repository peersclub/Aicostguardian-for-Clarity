import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

// PATCH - Update member role/details
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Check permissions - only admins and managers can update members
    if (!['SUPER_ADMIN', 'ADMIN', 'MANAGER'].includes(user.role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }

    const body = await req.json()

    // Check if member is part of this organization (via OrganizationMember table)
    const membership = await prisma.organizationMember.findUnique({
      where: {
        userId_organizationId: {
          userId: params.id,
          organizationId: user.organizationId!
        }
      },
      include: { user: true }
    })

    if (!membership || !membership.isActive) {
      return NextResponse.json({ error: 'Member not found in this organization' }, { status: 404 })
    }

    // Prevent demoting yourself if you're the only admin
    if (membership.userId === user.id && body.role && body.role !== 'ADMIN') {
      const adminCount = await prisma.organizationMember.count({
        where: {
          organizationId: user.organizationId!,
          role: 'ADMIN',
          isActive: true
        }
      })

      if (adminCount === 1) {
        return NextResponse.json(
          { error: 'Cannot demote the only admin' },
          { status: 400 }
        )
      }
    }

    // Update membership role in OrganizationMember table
    if (body.role) {
      await prisma.organizationMember.update({
        where: { id: membership.id },
        data: { role: body.role }
      })
    }

    // Update user details if provided (name, jobTitle, etc.)
    const { role, ...userUpdates } = body
    if (Object.keys(userUpdates).length > 0) {
      await prisma.user.update({
        where: { id: params.id },
        data: userUpdates
      })
    }

    // Fetch updated member data
    const updatedMember = await prisma.user.findUnique({
      where: { id: params.id }
    })

    return NextResponse.json({
      member: {
        ...updatedMember,
        role: body.role || membership.role // Return org-specific role
      }
    })
  } catch (error) {
    console.error('Failed to update member:', error)
    return NextResponse.json(
      { error: 'Failed to update member' },
      { status: 500 }
    )
  }
}

// DELETE - Remove member from organization
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Check permissions - only admins can remove members
    if (!['SUPER_ADMIN', 'ADMIN'].includes(user.role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }

    // Check if member is part of this organization (via OrganizationMember table)
    const membership = await prisma.organizationMember.findUnique({
      where: {
        userId_organizationId: {
          userId: params.id,
          organizationId: user.organizationId!
        }
      }
    })

    if (!membership || !membership.isActive) {
      return NextResponse.json({ error: 'Member not found in this organization' }, { status: 404 })
    }

    // Prevent removing yourself
    if (membership.userId === user.id) {
      return NextResponse.json(
        { error: 'Cannot remove yourself from the organization' },
        { status: 400 }
      )
    }

    // Soft-delete: Deactivate membership in OrganizationMember table
    await prisma.organizationMember.update({
      where: { id: membership.id },
      data: { isActive: false }
    })

    // If this was user's primary org, update it
    const memberUser = await prisma.user.findUnique({
      where: { id: params.id },
      select: { primaryOrganizationId: true, organizationId: true }
    })

    if (memberUser?.primaryOrganizationId === user.organizationId) {
      // Find another active org for this user
      const anotherMembership = await prisma.organizationMember.findFirst({
        where: {
          userId: params.id,
          isActive: true,
          organizationId: { not: user.organizationId! }
        }
      })

      await prisma.user.update({
        where: { id: params.id },
        data: {
          primaryOrganizationId: anotherMembership?.organizationId || null,
          // Also update legacy organizationId if it matches
          organizationId: memberUser.organizationId === user.organizationId
            ? (anotherMembership?.organizationId || null)
            : memberUser.organizationId
        }
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to remove member:', error)
    return NextResponse.json(
      { error: 'Failed to remove member' },
      { status: 500 }
    )
  }
}