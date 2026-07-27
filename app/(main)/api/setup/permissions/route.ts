import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'
import { permissionService } from '@/lib/services/permission.service'

export const dynamic = 'force-dynamic'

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

        // Only allow Admins to seed
        if (!['SUPER_ADMIN', 'OWNER', 'ADMIN'].includes(user.role)) {
            return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
        }

        await permissionService.seedPermissions(user.organizationId)

        return NextResponse.json({ success: true, message: 'Permissions seeded successfully' })
    } catch (error) {
        console.error('Failed to seed permissions:', error)
        return NextResponse.json({ error: 'Failed to seed permissions' }, { status: 500 })
    }
}
