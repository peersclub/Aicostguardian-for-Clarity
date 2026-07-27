import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'

export async function PATCH(req: Request) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return new NextResponse('Unauthorized', { status: 401 })
        }

        const body = await req.json()
        const { statusEmoji, statusText, statusExpiresAt, isDoNotDisturb } = body

        const user = await prisma.user.update({
            where: { email: session.user.email },
            data: {
                statusEmoji,
                statusText,
                statusExpiresAt: statusExpiresAt ? new Date(statusExpiresAt) : null,
                isDoNotDisturb
            }
        })

        return NextResponse.json(user)
    } catch (error) {
        console.error('[STATUS_UPDATE]', error)
        return new NextResponse('Internal Error', { status: 500 })
    }
}

export async function DELETE(req: Request) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return new NextResponse('Unauthorized', { status: 401 })
        }

        const user = await prisma.user.update({
            where: { email: session.user.email },
            data: {
                statusEmoji: null,
                statusText: null,
                statusExpiresAt: null,
                isDoNotDisturb: false
            }
        })

        return NextResponse.json(user)
    } catch (error) {
        console.error('[STATUS_DELETE]', error)
        return new NextResponse('Internal Error', { status: 500 })
    }
}
