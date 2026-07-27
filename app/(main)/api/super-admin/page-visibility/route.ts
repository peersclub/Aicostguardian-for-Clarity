import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// Helper to check if user is super admin
async function isSuperAdmin(email: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
        where: { email },
        select: { isSuperAdmin: true }
    })
    return user?.isSuperAdmin ?? false
}

// GET - List all page visibility rules
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        if (!await isSuperAdmin(session.user.email)) {
            return NextResponse.json({ error: 'Super admin access required' }, { status: 403 })
        }

        const pages = await prisma.pageVisibility.findMany({
            orderBy: { route: 'asc' }
        })

        return NextResponse.json({ pages })
    } catch (error) {
        console.error('Error fetching page visibility:', error)
        return NextResponse.json({ error: 'Failed to fetch pages' }, { status: 500 })
    }
}

// POST - Create new page visibility rule
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        if (!await isSuperAdmin(session.user.email)) {
            return NextResponse.json({ error: 'Super admin access required' }, { status: 403 })
        }

        const body = await request.json()
        const { route, title, enabled = true, requiresAuth = true, reason } = body

        if (!route) {
            return NextResponse.json({ error: 'Route is required' }, { status: 400 })
        }

        // Check if route already exists
        const existing = await prisma.pageVisibility.findUnique({
            where: { route }
        })

        if (existing) {
            return NextResponse.json({ error: 'Route already exists' }, { status: 409 })
        }

        const page = await prisma.pageVisibility.create({
            data: {
                route,
                title,
                enabled,
                requiresAuth,
                reason,
                createdBy: session.user.email
            }
        })

        return NextResponse.json({ page }, { status: 201 })
    } catch (error) {
        console.error('Error creating page visibility:', error)
        return NextResponse.json({ error: 'Failed to create page' }, { status: 500 })
    }
}

// PUT - Update page visibility (toggle enabled, update fields)
export async function PUT(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        if (!await isSuperAdmin(session.user.email)) {
            return NextResponse.json({ error: 'Super admin access required' }, { status: 403 })
        }

        const body = await request.json()
        const { id, enabled, requiresAuth, reason, title } = body

        if (!id) {
            return NextResponse.json({ error: 'ID is required' }, { status: 400 })
        }

        const updateData: any = { createdBy: session.user.email }
        if (typeof enabled === 'boolean') updateData.enabled = enabled
        if (typeof requiresAuth === 'boolean') updateData.requiresAuth = requiresAuth
        if (reason !== undefined) updateData.reason = reason
        if (title !== undefined) updateData.title = title

        const page = await prisma.pageVisibility.update({
            where: { id },
            data: updateData
        })

        return NextResponse.json({ page })
    } catch (error) {
        console.error('Error updating page visibility:', error)
        return NextResponse.json({ error: 'Failed to update page' }, { status: 500 })
    }
}

// DELETE - Remove page visibility rule
export async function DELETE(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        if (!await isSuperAdmin(session.user.email)) {
            return NextResponse.json({ error: 'Super admin access required' }, { status: 403 })
        }

        const { searchParams } = new URL(request.url)
        const id = searchParams.get('id')

        if (!id) {
            return NextResponse.json({ error: 'ID is required' }, { status: 400 })
        }

        await prisma.pageVisibility.delete({
            where: { id }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error deleting page visibility:', error)
        return NextResponse.json({ error: 'Failed to delete page' }, { status: 500 })
    }
}
