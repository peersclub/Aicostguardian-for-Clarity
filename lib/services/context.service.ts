import { prisma } from '@/lib/prisma';

export const contextService = {
    /**
     * Generates a markdown representation of a thread's conversation history.
     * @param threadId The ID of the thread to generate context for.
     * @returns The generated markdown string.
     */
    async generateContextMarkdown(threadId: string): Promise<string> {
        const thread = await prisma.aIThread.findUnique({
            where: { id: threadId },
            include: {
                messages: {
                    orderBy: { createdAt: 'asc' },
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true
                            }
                        }
                    }
                }
            }
        });

        if (!thread) {
            throw new Error('Thread not found');
        }

        let contextMarkdown = `# ${thread.title}\n\n`;
        contextMarkdown += `**Thread ID:** ${thread.id}\n`;
        contextMarkdown += `**Created:** ${new Date(thread.createdAt).toISOString()}\n`;
        contextMarkdown += `**Messages:** ${thread.messages.length}\n\n`;
        contextMarkdown += `---\n\n`;

        for (const message of thread.messages) {
            const role = message.role.toUpperCase();
            const timestamp = new Date(message.createdAt).toISOString();

            // Add user information for USER messages to distinguish between different users
            let roleDisplay = role;
            if (role === 'USER' && (message as any).user) {
                const userName = (message as any).user.name || (message as any).user.email;
                roleDisplay = `${role} (${userName})`;
            }

            contextMarkdown += `## ${roleDisplay} (${timestamp})\n\n`;
            contextMarkdown += `${message.content}\n\n`;

            const model = (message as any).model;
            const provider = (message as any).provider;
            if (model || provider) {
                contextMarkdown += `*Model: ${model || 'unknown'}${provider ? ` (${provider})` : ''}*\n\n`;
            }

            contextMarkdown += `---\n\n`;
        }

        return contextMarkdown;
    },

    /**
     * Updates the ThreadContext with the latest markdown.
     * @param threadId 
     * @param contextMarkdown 
     */
    async updateContextMarkdown(threadId: string, contextMarkdown: string) {
        // Check if context exists
        const existing = await prisma.threadContext.findUnique({
            where: { threadId }
        });

        if (existing) {
            return await prisma.threadContext.update({
                where: { threadId },
                data: { contextMarkdown }
            });
        } else {
            // We need more fields to create a new one, usually handled by endpoints. 
            // This is a partial update helper.
            return null;
        }
    }
};
