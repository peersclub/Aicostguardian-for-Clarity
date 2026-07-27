import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// Local slug helper (no slugify util exists in @/lib/utils)
function slugify(input: string): string {
    return input
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
}

// GET - List departments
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

        if (!user?.organizationId) {
            return NextResponse.json({ error: 'No organization found' }, { status: 404 })
        }

        const departments = await prisma.department.findMany({
            where: {
                organizationId: user.organizationId,
                isActive: true
            },
            include: {
                _count: {
                    select: { users: true }
                },
                manager: {
                    select: {
                        id: true,
                        name: true,
                        image: true,
                        email: true
                    }
                }
            },
            orderBy: { name: 'asc' }
        })

        return NextResponse.json({ departments })
    } catch (error) {
        console.error('Failed to fetch departments:', error)
        return NextResponse.json({ error: 'Failed to fetch departments' }, { status: 500 })
    }
}

// POST - Create department
export async function POST(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: { organization: true }
        })

        if (!user?.organizationId) {
            // Check if user has a primary organization (backup check)
            if (user?.primaryOrganizationId) {
                // We're good, continue using primaryOrganizationId if updated context logic requires it
                // For now, assume simple auth
            }
            return NextResponse.json({ error: 'No organization found' }, { status: 404 })
        }

        // Only admins/managers
        if (!['SUPER_ADMIN', 'ADMIN', 'MANAGER'].includes(user.role)) {
            return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
        }

        const body = await req.json()
        const { name, description, color, icon, managerId } = body

        if (!name) {
            return NextResponse.json({ error: 'Name is required' }, { status: 400 })
        }

        // Generate slug
        let slug = slugify(name)
        // Ensure uniqueness within org
        let counter = 1
        while (true) {
            const existing = await prisma.department.findUnique({
                where: {
                    organizationId_slug: {
                        organizationId: user.organizationId,
                        slug
                    }
                }
            })
            if (!existing) break
            slug = `${slugify(name)}-${counter}`
            counter++
        }

        const department = await prisma.department.create({
            data: {
                name,
                description,
                slug,
                color,
                icon,
                managerId: managerId || null,
                organizationId: user.organizationId
            }
        })

        return NextResponse.json({ department })

    } catch (error) {
        console.error('Failed to create department:', error)
        return NextResponse.json({ error: 'Failed to create department' }, { status: 500 })
    }
}
