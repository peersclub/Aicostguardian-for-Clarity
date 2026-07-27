import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const forwardSchema = z.object({
    messageId: z.string(),
    targetThreadId: z.string(),
});

export async function POST(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions) as any;
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const result = forwardSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json({ error: 'Invalid input', details: result.error }, { status: 400 });
        }

        const { messageId, targetThreadId } = result.data;

        // 1. Fetch Source Message and Thread
        const sourceMessage = await prisma.aIMessage.findUnique({
            where: { id: messageId },
            include: {
                thread: true,
                aiAttachments: true,
                user: true // Include author details
            }
        });

        if (!sourceMessage) {
            return NextResponse.json({ error: 'Message not found' }, { status: 404 });
        }

        // 2. Check Privacy Controls
        if (!sourceMessage.thread.isForwardingAllowed) {
            return NextResponse.json({ error: 'Forwarding is disabled for this thread' }, { status: 403 });
        }

        // 3. Verify Access to Target Thread
        const targetThread = await prisma.aIThread.findUnique({
            where: {
                id: targetThreadId,
                OR: [
                    { userId: session.user.id },
                    { collaborators: { some: { userId: session.user.id } } }
                ]
            }
        });

        if (!targetThread) {
            return NextResponse.json({ error: 'Target thread not found or access denied' }, { status: 404 });
        }

        // 4. Create Forwarded Message
        // Determine original source ID (chain preservation or direct parent?)
        // Using direct parent but tracking hops via increment

        // Prepare metadata with attribution
        const metadata = (sourceMessage.metadata as any) || {}

        // Create new metadata with original attribution
        // If it's already a forwarded message, preserve original originalAuthor if possible, 
        // OR just chain it. The requirement "forwarded from user original timestamp" usually means 
        // the original author of THIS message being forwarded.
        // Let's store the immediate source for now as per "Forwarded from [User]" 

        const newMetadata = {
            ...metadata,
            originalAuthorName: sourceMessage.user?.name || 'Unknown User',
            originalTimestamp: sourceMessage.createdAt.toISOString()
        }

        const newMessage = await prisma.aIMessage.create({
            data: {
                threadId: targetThreadId,
                role: sourceMessage.role,
                content: sourceMessage.content,
                userId: session.user.id, // The forwarder is the author of the new message
                status: 'SENT',

                // Forwarding Metadata
                isForwarded: true,
                forwardedFromId: sourceMessage.id, // Point to the immediate parent
                forwardCount: sourceMessage.forwardCount + 1,
                metadata: newMetadata,

                // Copy other metadata
                modelReason: sourceMessage.modelReason,
                selectedModel: sourceMessage.selectedModel,
                selectedProvider: sourceMessage.selectedProvider,
            }
        });

        // 5. Handle Attachments (Clone records, pointer to same files)
        if (sourceMessage.aiAttachments.length > 0) {
            const attachmentsToCreate = sourceMessage.aiAttachments.map(att => ({
                threadId: targetThreadId,
                userId: session.user.id,
                messageId: newMessage.id,
                name: att.name,
                originalName: att.originalName,
                type: att.type,
                mimeType: att.mimeType,
                size: att.size,
                url: att.url,
                base64Data: att.base64Data, // Duplicating data for independence? Or link?
                // Cloning ensures if original is deleted, this remains.
                textContent: att.textContent,
                isProcessed: att.isProcessed,
                dimensions: att.dimensions ?? undefined,
                duration: att.duration,
                pageCount: att.pageCount
            }));

            await prisma.aIAttachment.createMany({
                data: attachmentsToCreate
            });
        }

        return NextResponse.json(newMessage);

    } catch (error) {
        console.error('Forwarding error:', error);
        return NextResponse.json({ error: 'Failed to forward message' }, { status: 500 });
    }
}
