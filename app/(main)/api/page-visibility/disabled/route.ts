import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// GET - List all disabled routes (for navigation filtering)
// This is a public API that returns only the disabled routes
export async function GET(request: NextRequest) {
    try {
        const disabledPages = await prisma.pageVisibility.findMany({
            where: { enabled: false },
            select: { route: true }
        })

        return NextResponse.json({
            disabledRoutes: disabledPages.map(p => p.route)
        })
    } catch (error) {
        console.error('Error fetching disabled routes:', error)
        // Return empty array on error so navigation doesn't break
        return NextResponse.json({ disabledRoutes: [] })
    }
}
