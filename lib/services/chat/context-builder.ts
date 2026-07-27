import prisma from '@/lib/prisma';
import { formatMultipleFilesForPrompt } from '@/lib/services/file-processor.service';

export class ContextBuilder {
    /**
     * Build messages with project context and attachments
     */
    static async buildMessages(
        userMessage: string,
        projectContext: any,
        attachmentIds: string[],
        threadId: string,
        history: any[],
        targetProvider: string
    ): Promise<any[]> {
        let attachmentContent = '';
        let imageAttachments: Array<{ mimeType: string, base64Data: string }> = [];
        let fileAttachments: Array<{ mimeType: string, base64Data: string, name: string }> = [];

        const provider = targetProvider.toLowerCase();
        const supportsNativeFiles = provider === 'claude' || provider === 'anthropic' || provider === 'gemini' || provider === 'google';

        if (attachmentIds && Array.isArray(attachmentIds) && attachmentIds.length > 0) {
            try {
                const attachments = await prisma.aIAttachment.findMany({
                    where: {
                        id: { in: attachmentIds },
                        threadId: threadId,
                        deletedAt: null,
                    },
                    select: {
                        originalName: true,
                        textContent: true,
                        isProcessed: true,
                        type: true,
                        base64Data: true,
                        mimeType: true,
                    }
                });

                // 1. Process Text Attachments
                const attachmentsWithContent = attachments
                    .filter(att => {
                        const isPdf = att.mimeType === 'application/pdf';
                        const shouldSkipText = supportsNativeFiles && isPdf;
                        return att.textContent && !shouldSkipText;
                    })
                    .map(att => ({
                        filename: att.originalName,
                        textContent: att.textContent
                    }));

                if (attachmentsWithContent.length > 0) {
                    attachmentContent = formatMultipleFilesForPrompt(attachmentsWithContent);
                }

                // 2. Process Image Attachments
                imageAttachments = attachments
                    .filter((att: any) => att.mimeType && att.mimeType.startsWith('image/') && att.base64Data)
                    .map((att: any) => ({
                        mimeType: att.mimeType,
                        base64Data: att.base64Data
                    }));

                // 3. Process Native Files (PDFs for Claude/Gemini)
                if (supportsNativeFiles) {
                    fileAttachments = attachments
                        .filter((att: any) => att.mimeType === 'application/pdf' && att.base64Data)
                        .map((att: any) => ({
                            mimeType: att.mimeType,
                            base64Data: att.base64Data,
                            name: att.originalName
                        }));
                }

            } catch (attachmentError) {
                console.warn('[ContextBuilder] Could not fetch attachments:', attachmentError);
            }
        }

        return this.buildMessagesWithContext(
            userMessage,
            projectContext,
            attachmentContent,
            imageAttachments,
            fileAttachments,
            history
        );
    }

    /**
     * Helper to build final message array
     */
    private static buildMessagesWithContext(
        userMessage: string,
        projectContext: any,
        attachmentContent: string,
        imageAttachments: Array<{ mimeType: string, base64Data: string }> = [],
        fileAttachments: Array<{ mimeType: string, base64Data: string, name: string }> = [],
        history: any[] = []
    ) {
        const messages: any[] = [];

        // Add system message if project context exists
        if (projectContext) {
            let systemPrompt = '';

            if (projectContext.systemPrompt) systemPrompt += projectContext.systemPrompt;
            if (projectContext.instructions) {
                systemPrompt += systemPrompt ? '\n\n' : '';
                systemPrompt += `Instructions: ${projectContext.instructions}`;
            }
            if (projectContext.projectGoals) {
                systemPrompt += systemPrompt ? '\n\n' : '';
                systemPrompt += `Project Goals: ${projectContext.projectGoals}`;
            }
            if (projectContext.expectedOutcome) {
                systemPrompt += systemPrompt ? '\n\n' : '';
                systemPrompt += `Expected Outcome: ${projectContext.expectedOutcome}`;
            }
            if (projectContext.keywords && projectContext.keywords.length > 0) {
                systemPrompt += systemPrompt ? '\n\n' : '';
                systemPrompt += `Relevant Keywords: ${projectContext.keywords.join(', ')}`;
            }
            if (projectContext.projectType) {
                systemPrompt += systemPrompt ? '\n\n' : '';
                systemPrompt += `Project Type: ${projectContext.projectType.replace('_', ' ').toLowerCase()}`;
            }
            if (projectContext.category) {
                systemPrompt += systemPrompt ? '\n\n' : '';
                systemPrompt += `Category: ${projectContext.category}`;
            }

            if (systemPrompt) {
                messages.push({ role: 'system', content: systemPrompt });
            }
        }

        // Add conversation history
        if (history.length > 0) {
            messages.push(...history);
        }

        // Add user message with attachment content
        let fullUserMessage = userMessage;
        if (attachmentContent) {
            fullUserMessage += attachmentContent;
        }

        // Handle multi-modal content
        const hasImages = imageAttachments.length > 0;
        const hasFiles = fileAttachments.length > 0;

        if (hasImages || hasFiles) {
            const contentParts: any[] = [
                { type: 'text', text: fullUserMessage }
            ];

            imageAttachments.forEach(img => {
                if (img.base64Data) {
                    contentParts.push({
                        type: 'image_url',
                        image_url: {
                            url: `data:${img.mimeType || 'image/png'};base64,${img.base64Data}`
                        }
                    });
                }
            });

            fileAttachments.forEach(file => {
                if (file.base64Data) {
                    contentParts.push({
                        type: 'file_attachment',
                        mimeType: file.mimeType,
                        base64Data: file.base64Data,
                        name: file.name
                    });
                }
            });

            // Verify content is not empty
            if (contentParts.length > 0) {
                messages.push({ role: 'user', content: contentParts });
            }
        } else {
            // Ensure text content is not empty
            const finalContent = fullUserMessage.trim() || ' ';
            messages.push({ role: 'user', content: finalContent });
        }

        // Deep cleaning of ALL messages to satisfy "non-empty content" constraint
        // This handles cases where history might contain empty messages or invalid structures
        const cleanedMessages = messages.map(msg => {
            if (Array.isArray(msg.content)) {
                // Filter out empty text blocks from content array
                const validParts = msg.content.filter((p: any) =>
                    (p.type !== 'text') || (p.text && p.text.trim().length > 0)
                );
                // If no valid parts remain, fallback to placeholder text
                if (validParts.length === 0) {
                    return { ...msg, content: '...' };
                }
                return { ...msg, content: validParts };
            } else if (typeof msg.content === 'string') {
                // Ensure string content is not empty
                if (!msg.content || msg.content.trim().length === 0) {
                    return { ...msg, content: '...' };
                }
                return msg;
            }
            // Pass through if content is neither string nor array (shouldn't happen for standard messages)
            return msg;
        });

        return cleanedMessages;

        return messages;
    }
}
