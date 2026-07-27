import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { prisma } from '@/lib/prisma'

export async function DELETE(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    try {
        const { id } = params

        // Verify ownership
        const savedMessage = await prisma.savedMessage.findUnique({
            where: { id }
        })

        if (!savedMessage) {
            return new NextResponse('Saved message not found', { status: 404 })
        }

        if (savedMessage.userId !== session.user.id) {
            return new NextResponse('Unauthorized', { status: 403 })
        }

        await prisma.savedMessage.delete({
            where: { id }
        })

        return new NextResponse(null, { status: 204 })
    } catch (error) {
        console.error('Error deleting saved message:', error)
        return new NextResponse('Internal Server Error', { status: 500 })
    }
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    try {
        const { id } = params
        const body = await req.json()
        const { note, reminderAt, isCompleted } = body

        // Verify ownership
        const savedMessage = await prisma.savedMessage.findUnique({
            where: { id }
        })

        if (!savedMessage) {
            return new NextResponse('Saved message not found', { status: 404 })
        }

        if (savedMessage.userId !== session.user.id) {
            return new NextResponse('Unauthorized', { status: 403 })
        }

        const updatedSavedMessage = await prisma.savedMessage.update({
            where: { id },
            data: {
                note: note !== undefined ? note : undefined,
                reminderAt: reminderAt !== undefined ? (reminderAt ? new Date(reminderAt) : null) : undefined,
                isCompleted: isCompleted !== undefined ? isCompleted : undefined
            }
        })

        // If reminderAt is set, enqueue a reminder job
        if (reminderAt) {
            const { notificationQueue } = await import('@/lib/notifications/queue.service')
            await notificationQueue.enqueue({
                id: `reminder-${updatedSavedMessage.id}-${Date.now()}`,
                type: 'reminder',
                priority: 2, // Medium priority
                data: {
                    savedMessageId: updatedSavedMessage.id
                },
                attempts: 0,
                maxAttempts: 3,
                createdAt: new Date(),
                scheduledFor: new Date(reminderAt)
            })
            console.log(`Reminder job enqueued for saved message ${updatedSavedMessage.id}`)
        }

        return NextResponse.json(updatedSavedMessage)
    } catch (error) {
        console.error('Error updating saved message:', error)
        return new NextResponse('Internal Server Error', { status: 500 })
    }
}
