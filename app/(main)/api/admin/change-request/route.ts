import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { prisma } from '@/lib/prisma'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

/**
 * Admin change request endpoint
 * Handles requests from users to change settings or configurations
 */
export async function POST(req: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions) as any
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const { requestMessage, currentSettings, requestedChanges } = body

    if (!requestMessage) {
      return NextResponse.json(
        { error: 'Request message is required' },
        { status: 400 }
      )
    }

    // Create audit log for the change request
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'CHANGE_REQUEST_SUBMITTED',
        severity: 'LOW',
        targetType: 'Settings',
        targetId: 'admin-settings',
        metadata: {
          requestMessage,
          currentSettings,
          requestedChanges,
          timestamp: new Date().toISOString(),
        },
      },
    })

    // In a real implementation, this would:
    // 1. Create a ticket/notification for admins
    // 2. Send email to admin team
    // 3. Store the request in a database table
    // For now, just log and return success

    console.log('Change request received:', {
      userId: session.user.id,
      message: requestMessage,
      settings: currentSettings,
      changes: requestedChanges,
    })

    return NextResponse.json({
      success: true,
      message: 'Change request submitted successfully',
      requestId: Date.now().toString(),
    })
  } catch (error) {
    console.error('Change request error:', error)
    return NextResponse.json(
      { error: 'Failed to submit change request' },
      { status: 500 }
    )
  }
}
