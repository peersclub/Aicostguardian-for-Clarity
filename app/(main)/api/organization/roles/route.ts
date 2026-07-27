import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { organization: true }
    })

    if (!user || !user.organizationId) {
      return NextResponse.json({ error: 'No organization found' }, { status: 404 })
    }

    // Fetch roles with their permissions
    const roles = await prisma.role.findMany({
      where: { organizationId: user.organizationId },
      include: { permissions: true }
    })

    // Fetch all available permissions (so Frontend can list them for assignment)
    const allPermissions = await prisma.permission.findMany({
      where: { organizationId: user.organizationId }
    })

    return NextResponse.json({ roles, availablePermissions: allPermissions })
  } catch (error) {
    console.error('Failed to fetch roles:', error)
    return NextResponse.json({ error: 'Failed to fetch roles' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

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

    const newRole = await prisma.role.create({
      data: {
        name,
        organizationId: user.organizationId,
        permissions: {
          connect: permissionIds.map((id: string) => ({ id }))
        }
      },
      include: { permissions: true }
    })

    return NextResponse.json(newRole)
  } catch (error) {
    console.error('Failed to create role:', error)
    return NextResponse.json({ error: 'Failed to create role' }, { status: 500 })
  }
}