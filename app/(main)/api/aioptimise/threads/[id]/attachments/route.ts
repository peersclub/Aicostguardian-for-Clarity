import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import prisma from '@/lib/prisma';
import { formatFileSize } from '@/lib/services/file-processor.service';

// Force dynamic rendering
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * GET /api/aioptimise/threads/[id]/attachments
 * 
 * Returns all attachments for a thread with stats (WhatsApp-style)
 */
export async function GET(
    request: NextRequest,
    context: { params: Promise<{ id: string }> } | { params: { id: string } }
) {
    try {
        const params = 'then' in context.params ? await context.params : context.params;
        const threadId = params.id;

        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify thread access
        const thread = await prisma.aIThread.findUnique({
            where: {
                id: threadId,
                OR: [
                    { userId: session.user.id },
                    {
                        collaborators: {
                            some: {
                                userId: session.user.id,
                                acceptedAt: { not: null }
                            }
                        }
                    }
                ]
            },
        });

        if (!thread) {
            return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
        }

        // Get all non-deleted attachments
        const attachments = await prisma.aIAttachment.findMany({
            where: {
                threadId,
                deletedAt: null,
            },
            orderBy: { createdAt: 'desc' },
            include: {
                uploader: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        image: true,
                    }
                }
            }
        });

        // Calculate stats
        const stats = {
            totalCount: attachments.length,
            totalSize: attachments.reduce((sum, att) => sum + att.size, 0),
            totalSizeFormatted: formatFileSize(attachments.reduce((sum, att) => sum + att.size, 0)),
            byType: {
                images: attachments.filter(a => a.type === 'IMAGE').length,
                documents: attachments.filter(a => a.type === 'DOCUMENT').length,
                audio: attachments.filter(a => a.type === 'AUDIO').length,
                video: attachments.filter(a => a.type === 'VIDEO').length,
                code: attachments.filter(a => a.type === 'CODE').length,
                other: attachments.filter(a => a.type === 'OTHER').length,
            },
            byTypeSizes: {
                images: formatFileSize(attachments.filter(a => a.type === 'IMAGE').reduce((s, a) => s + a.size, 0)),
                documents: formatFileSize(attachments.filter(a => a.type === 'DOCUMENT').reduce((s, a) => s + a.size, 0)),
                audio: formatFileSize(attachments.filter(a => a.type === 'AUDIO').reduce((s, a) => s + a.size, 0)),
                video: formatFileSize(attachments.filter(a => a.type === 'VIDEO').reduce((s, a) => s + a.size, 0)),
            }
        };

        // Format attachments for response (exclude base64Data to reduce payload)
        const formattedAttachments = attachments.map(att => ({
            id: att.id,
            name: att.name,
            originalName: att.originalName,
            type: att.type,
            mimeType: att.mimeType,
            size: att.size,
            sizeFormatted: formatFileSize(att.size),
            url: att.url,
            hasTextContent: !!att.textContent,
            isProcessed: att.isProcessed,
            pageCount: att.pageCount,
            dimensions: att.dimensions,
            createdAt: att.createdAt,
            uploader: att.uploader,
            messageId: att.messageId,
        }));

        return NextResponse.json({
            attachments: formattedAttachments,
            stats,
        });

    } catch (error) {
        console.error('Failed to fetch attachments:', error);
        return NextResponse.json(
            { error: 'Failed to fetch attachments' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/aioptimise/threads/[id]/attachments
 * 
 * Soft delete an attachment (query param: attachmentId)
 */
export async function DELETE(
    request: NextRequest,
    context: { params: Promise<{ id: string }> } | { params: { id: string } }
) {
    try {
        const params = 'then' in context.params ? await context.params : context.params;
        const threadId = params.id;
        const { searchParams } = new URL(request.url);
        const attachmentId = searchParams.get('attachmentId');

        if (!attachmentId) {
            return NextResponse.json({ error: 'attachmentId is required' }, { status: 400 });
        }

        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify thread access (owner or admin collaborator)
        const thread = await prisma.aIThread.findUnique({
            where: {
                id: threadId,
                OR: [
                    { userId: session.user.id },
                    {
                        collaborators: {
                            some: {
                                userId: session.user.id,
                                acceptedAt: { not: null },
                                role: { in: ['ADMIN', 'EDITOR'] }
                            }
                        }
                    }
                ]
            },
        });

        if (!thread) {
            return NextResponse.json({ error: 'Thread not found or insufficient permissions' }, { status: 404 });
        }

        // Soft delete the attachment
        const attachment = await prisma.aIAttachment.update({
            where: {
                id: attachmentId,
                threadId,
            },
            data: {
                deletedAt: new Date(),
                deletedBy: session.user.id,
            }
        });

        return NextResponse.json({
            success: true,
            message: 'Attachment deleted',
            attachment: {
                id: attachment.id,
                name: attachment.name,
            }
        });

    } catch (error) {
        console.error('Failed to delete attachment:', error);
        return NextResponse.json(
            { error: 'Failed to delete attachment' },
            { status: 500 }
        );
    }
}
