import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// GET - Check if a specific route is accessible
// Used by middleware or client-side to check page availability
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const route = searchParams.get('route')

        if (!route) {
            return NextResponse.json({ error: 'Route parameter required' }, { status: 400 })
        }

        // Check if user is super admin (they bypass all restrictions)
        const session = await getServerSession(authOptions)
        if (session?.user?.email) {
            const user = await prisma.user.findUnique({
                where: { email: session.user.email },
                select: { isSuperAdmin: true }
            })

            if (user?.isSuperAdmin) {
                return NextResponse.json({
                    route,
                    accessible: true,
                    reason: 'Super admin bypass',
                    isSuperAdmin: true
                })
            }
        }

        // Find visibility rule for this route
        const visibility = await prisma.pageVisibility.findUnique({
            where: { route }
        })

        // If no rule exists, page is accessible by default
        if (!visibility) {
            return NextResponse.json({
                route,
                accessible: true,
                reason: 'No visibility rule',
                requiresAuth: true // Default to requiring auth
            })
        }

        // Check if page is disabled
        if (!visibility.enabled) {
            return NextResponse.json({
                route,
                accessible: false,
                reason: visibility.reason || 'Page is disabled',
                requiresAuth: visibility.requiresAuth
            })
        }

        // Page is enabled
        return NextResponse.json({
            route,
            accessible: true,
            reason: null,
            requiresAuth: visibility.requiresAuth
        })
    } catch (error) {
        console.error('Error checking page visibility:', error)
        return NextResponse.json({ error: 'Failed to check visibility' }, { status: 500 })
    }
}
