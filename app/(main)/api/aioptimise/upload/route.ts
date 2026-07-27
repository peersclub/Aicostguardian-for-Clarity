import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'
import crypto from 'crypto'
import {
  extractTextContent,
  getAttachmentType,
  formatFileSize
} from '@/lib/services/file-processor.service'

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic'
export const maxDuration = 30 // 30 seconds timeout for file uploads

// POST /api/aioptimise/upload - Handle file uploads
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const formData = await req.formData()
    const file = formData.get('file') as File
    const threadId = formData.get('threadId') as string
    const messageId = formData.get('messageId') as string | null

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    if (!threadId) {
      return NextResponse.json({ error: 'threadId is required' }, { status: 400 })
    }

    // Verify thread access
    const thread = await prisma.aIThread.findFirst({
      where: {
        id: threadId,
        OR: [
          { userId: user.id },
          {
            collaborators: {
              some: {
                userId: user.id,
                acceptedAt: { not: null }
              }
            }
          }
        ]
      }
    })

    if (!thread) {
      return NextResponse.json({ error: 'Thread not found or unauthorized' }, { status: 404 })
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return NextResponse.json({
        error: 'File too large. Maximum size is 10MB'
      }, { status: 400 })
    }

    // Validate file type
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
      'text/plain',
      'text/markdown',
      'text/csv',
      'application/json',
      'application/javascript',
      'text/javascript',
      'text/html',
      'text/css',
      'application/x-python-code',
      'text/x-python',
      'application/x-typescript',
      'text/x-typescript',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/msword'
    ]

    const fileType = file.type || 'application/octet-stream'
    const isCodeFile = file.name.match(/\.(js|ts|jsx|tsx|py|java|c|cpp|cs|go|rs|rb|php|swift|kt|scala|r|m|h|sh|bash|zsh|fish|ps1|bat|cmd)$/i)

    if (!allowedTypes.includes(fileType) && !isCodeFile) {
      return NextResponse.json({
        error: 'File type not supported'
      }, { status: 400 })
    }

    // Generate unique filename for reference
    const fileExtension = file.name.split('.').pop() || 'bin'
    const uniqueId = crypto.randomBytes(16).toString('hex')
    const fileName = `${uniqueId}.${fileExtension}`

    // Convert file to buffer for processing
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Get attachment type
    const attachmentType = getAttachmentType(fileType)

    // Extract text content from the file
    const processingResult = await extractTextContent({
      buffer,
      mimeType: fileType,
      filename: file.name
    })

    console.log('[Upload] Text extraction result:', {
      filename: file.name,
      mimeType: fileType,
      isProcessed: processingResult.isProcessed,
      hasTextContent: !!processingResult.textContent,
      textContentLength: processingResult.textContent?.length || 0,
      processingError: processingResult.processingError
    })

    // Always store base64 for files that need native AI handling
    // PDFs are needed for native handling (Claude/Gemini can read them directly)
    // Images up to 1MB for preview
    const shouldStoreBase64 =
      fileType === 'application/pdf' ||
      file.size < 1024 * 1024 // Images under 1MB
    const base64Data = shouldStoreBase64 ? buffer.toString('base64') : null

    // Create AIAttachment record in database
    const attachment = await prisma.aIAttachment.create({
      data: {
        threadId,
        messageId: messageId || null,
        userId: user.id,
        name: fileName,
        originalName: file.name,
        type: attachmentType,
        mimeType: fileType,
        size: file.size,
        url: null, // Will be set when external storage is configured
        base64Data,
        textContent: processingResult.textContent,
        isProcessed: processingResult.isProcessed,
        processingError: processingResult.processingError,
        pageCount: processingResult.pageCount,
      }
    })

    return NextResponse.json({
      success: true,
      attachment: {
        id: attachment.id,
        name: attachment.originalName,
        size: attachment.size,
        sizeFormatted: formatFileSize(attachment.size),
        type: attachment.type,
        mimeType: attachment.mimeType,
        url: attachment.url,
        hasTextContent: !!attachment.textContent,
        isProcessed: attachment.isProcessed,
        processingError: attachment.processingError,
        pageCount: attachment.pageCount,
        createdAt: attachment.createdAt,
      }
    })

  } catch (error: any) {
    console.error('File upload error:', error);
    return NextResponse.json({
      error: 'Failed to upload file',
      details: error instanceof Error ? error.message : String(error),
      stack: process.env.NODE_ENV === 'development' ? error?.stack : undefined
    }, { status: 500 })
  }
}

// GET /api/aioptimise/upload - Download attachment
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const attachmentId = searchParams.get('attachmentId')

    if (!attachmentId) {
      return NextResponse.json({ error: 'attachmentId is required' }, { status: 400 })
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Get attachment with thread access check
    const attachment = await prisma.aIAttachment.findFirst({
      where: {
        id: attachmentId,
        deletedAt: null,
        thread: {
          OR: [
            { userId: user.id },
            {
              collaborators: {
                some: {
                  userId: user.id,
                  acceptedAt: { not: null }
                }
              }
            }
          ]
        }
      }
    })

    if (!attachment) {
      return NextResponse.json({ error: 'Attachment not found' }, { status: 404 })
    }

    const download = searchParams.get('download') === 'true'

    // Serve file content if requested and available
    if (download && attachment.base64Data) {
      const buffer = Buffer.from(attachment.base64Data, 'base64')
      return new NextResponse(buffer, {
        headers: {
          'Content-Type': attachment.mimeType,
          'Content-Length': buffer.length.toString(),
          'Content-Disposition': `inline; filename="${attachment.originalName}"`
        }
      })
    }

    // Return attachment info
    return NextResponse.json({
      attachment: {
        id: attachment.id,
        name: attachment.originalName,
        url: attachment.url || `/api/aioptimise/upload?attachmentId=${attachment.id}&download=true`,
        mimeType: attachment.mimeType,
        size: attachment.size,
        sizeFormatted: formatFileSize(attachment.size),
      }
    })

  } catch (error) {
    console.error('Get attachment error:', error)
    return NextResponse.json({
      error: 'Failed to fetch attachment',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}