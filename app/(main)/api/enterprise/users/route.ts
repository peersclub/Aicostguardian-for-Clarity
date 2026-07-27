import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { userService } from '@/lib/enterprise/user.service'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    const user = await prisma.user.findUnique({
        where: { email: session.user.email }
    })

    if (!user?.organizationId) {
        return new NextResponse('Organization not found', { status: 404 })
    }

    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
        return new NextResponse('Forbidden', { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const query = searchParams.get('q')

    if (!query) {
        return NextResponse.json([])
    }

    const users = await userService.searchUsers(user.organizationId, query)
    return NextResponse.json(users)
}

export async function DELETE(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    const admin = await prisma.user.findUnique({
        where: { email: session.user.email }
    })

    if (!admin?.organizationId) {
        return new NextResponse('Organization not found', { status: 404 })
    }

    if (admin.role !== 'ADMIN' && admin.role !== 'SUPER_ADMIN') {
        return new NextResponse('Forbidden', { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('userId')

    if (!userId) {
        return new NextResponse('User ID required', { status: 400 })
    }

    try {
        await userService.deleteUser(userId, admin.organizationId, admin.id)
        return new NextResponse('User deleted', { status: 200 })
    } catch (error) {
        console.error('Delete user failed:', error)
        return new NextResponse('Internal Server Error', { status: 500 })
    }
}
