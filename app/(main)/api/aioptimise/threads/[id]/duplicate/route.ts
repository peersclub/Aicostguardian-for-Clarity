
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';
import { threadManager } from '@/src/services/thread-manager';
import { MessageRole } from '@prisma/client';

export async function POST(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions) as any;
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // 1. Get the original thread
        const originalThread = await prisma.aIThread.findUnique({
            where: {
                id: params.id,
                OR: [
                    { userId: session.user.id }, // Owner
                    {
                        collaborators: {
                            some: {
                                userId: session.user.id,
                                acceptedAt: { not: null } // Collaborator
                            }
                        }
                    }
                ]
            },
            include: {
                messages: {
                    orderBy: { createdAt: 'asc' }
                }
            }
        });

        if (!originalThread) {
            return NextResponse.json({ error: 'Thread not found or access denied' }, { status: 404 });
        }

        // 2. Create the new thread
        const newThread = await prisma.aIThread.create({
            data: {
                userId: session.user.id,
                title: `${originalThread.title} (Copy)`,
                topic: originalThread.topic,
                canvas: originalThread.canvas as any,
                mode: originalThread.mode,
                metadata: originalThread.metadata as any,
                aiAbsorberMode: originalThread.aiAbsorberMode,
                // Clone messages
                messages: {
                    create: originalThread.messages.map(msg => ({
                        role: msg.role,
                        content: msg.content,
                        // Attribute user messages to the copier, keep assistant messages null
                        userId: msg.role === MessageRole.USER ? session.user.id : null,

                        // Correct schema fields
                        selectedModel: msg.selectedModel,
                        selectedProvider: msg.selectedProvider,
                        modelReason: msg.modelReason,

                        // Token & Cost metrics
                        promptTokens: msg.promptTokens,
                        completionTokens: msg.completionTokens,
                        totalTokens: msg.totalTokens,
                        cost: msg.cost,

                        // Other metadata
                        isAbsorbedMessage: msg.isAbsorbedMessage,
                        status: 'SENT', // Reset status just in case

                        // Don't copy: id, createdAt, updatedAt, threadId, feedback, rating
                        // files, images, voiceTranscript - copy if needed. 
                        // Assuming simple text copy for now but schema has JSON fields.
                        // Ideally we copy them too:
                        files: msg.files as any,
                        images: msg.images as any,
                        voiceTranscript: msg.voiceTranscript,
                        voiceDuration: msg.voiceDuration,
                    }))
                }
            }
        });

        // 3. Log activity
        await threadManager.logActivity(
            newThread.id,
            'created',
            session.user.id,
            { sourceThreadId: originalThread.id, action: 'duplicate' }
        );

        return NextResponse.json({ thread: newThread });

    } catch (error) {
        console.error('Failed to duplicate thread:', error);
        return NextResponse.json(
            { error: 'Failed to duplicate thread' },
            { status: 500 }
        );
    }
}
