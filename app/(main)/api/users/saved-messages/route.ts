import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    try {
        const savedMessages = await prisma.savedMessage.findMany({
            where: {
                userId: session.user.id
            },
            include: {
                message: true
            },
            orderBy: {
                savedAt: 'desc'
            }
        })

        return NextResponse.json(savedMessages)
    } catch (error) {
        console.error('Error fetching saved messages:', error)
        return new NextResponse('Internal Server Error', { status: 500 })
    }
}

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    try {
        const body = await req.json()
        const { messageId, note, reminderAt } = body

        if (!messageId) {
            return new NextResponse('Message ID is required', { status: 400 })
        }

        // Check if it's an AIMessage
        const aiMessage = await prisma.aIMessage.findUnique({ where: { id: messageId } })
        let savedMessage

        if (aiMessage) {
            savedMessage = await prisma.savedMessage.upsert({
                where: {
                    userId_aiMessageId: {
                        userId: session.user.id,
                        aiMessageId: messageId
                    }
                },
                update: {
                    note: note !== undefined ? note : undefined,
                    reminderAt: reminderAt ? new Date(reminderAt) : undefined
                },
                create: {
                    userId: session.user.id,
                    aiMessageId: messageId,
                    note,
                    reminderAt: reminderAt ? new Date(reminderAt) : null
                }
            })
        } else {
            savedMessage = await prisma.savedMessage.upsert({
                where: {
                    userId_messageId: {
                        userId: session.user.id,
                        messageId
                    }
                },
                update: {
                    note: note !== undefined ? note : undefined,
                    reminderAt: reminderAt ? new Date(reminderAt) : undefined
                },
                create: {
                    userId: session.user.id,
                    messageId,
                    note,
                    reminderAt: reminderAt ? new Date(reminderAt) : null
                }
            })
        }

        // If reminderAt is set, enqueue a reminder job
        if (reminderAt) {
            const { notificationQueue } = await import('@/lib/notifications/queue.service')
            await notificationQueue.enqueue({
                id: `reminder-${savedMessage.id}-${Date.now()}`,
                type: 'reminder',
                priority: 2, // Medium priority
                data: {
                    savedMessageId: savedMessage.id
                },
                attempts: 0,
                maxAttempts: 3,
                createdAt: new Date(),
                scheduledFor: new Date(reminderAt)
            })
            console.log(`Reminder job enqueued for saved message ${savedMessage.id}`)
        }

        return NextResponse.json(savedMessage)
    } catch (error) {
        console.error('Error saving message:', error)
        return new NextResponse('Internal Server Error', { status: 500 })
    }
}
