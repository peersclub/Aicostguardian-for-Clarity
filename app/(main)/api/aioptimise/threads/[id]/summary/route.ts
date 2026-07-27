import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/api/with-auth';
import { prisma } from '@/lib/prisma';
import { userService } from '@/lib/core/user.service';
import Anthropic from '@anthropic-ai/sdk';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

/**
 * GET /api/aioptimise/threads/[id]/summary
 * Generate a concise AI summary for new collaborators joining a thread
 */
async function handleGET(
    req: NextRequest,
    session: any,
    params: { id: string }
) {
    try {
        // Ensure user exists with organization
        const user = await userService.ensureUser({
            email: session.user.email,
            name: session.user.name,
            image: session.user.image
        });

        // Get thread with messages and collaborators
        const thread = await prisma.aIThread.findUnique({
            where: {
                id: params.id,
                OR: [
                    { userId: user.id },
                    {
                        collaborators: {
                            some: {
                                userId: user.id,
                                // Allow even pending collaborators to see summary after accepting
                            }
                        }
                    }
                ]
            },
            include: {
                messages: {
                    orderBy: { createdAt: 'desc' },
                    take: 50, // Get last 50 messages for summary
                    select: {
                        id: true,
                        role: true,
                        content: true,
                        createdAt: true,
                    }
                },
                collaborators: {
                    where: { acceptedAt: { not: null } },
                    include: {
                        user: {
                            select: { name: true, email: true }
                        }
                    }
                },
                user: {
                    select: { name: true, email: true }
                }
            }
        });

        if (!thread) {
            return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
        }

        // Build participants list
        const participants = new Set<string>();
        if (thread.user?.name) participants.add(thread.user.name);
        thread.collaborators.forEach(c => {
            if (c.user?.name) participants.add(c.user.name);
        });

        // Get message count
        const messageCount = await prisma.aIMessage.count({
            where: { threadId: params.id }
        });

        // If no messages, return empty summary
        if (thread.messages.length === 0) {
            return NextResponse.json({
                summary: "This conversation hasn't started yet. Be the first to contribute!",
                messageCount: 0,
                participants: Array.from(participants),
                startedAt: thread.createdAt
            });
        }

        // Build conversation text for summarization
        const conversationText = thread.messages
            .reverse() // Put in chronological order
            .slice(0, 30) // Limit for API
            .map(m => `${m.role === 'USER' ? 'Human' : 'AI'}: ${m.content.slice(0, 500)}`)
            .join('\n\n');

        // Generate summary using Claude
        let summary = '';
        try {
            // Try to get user's API key first
            const apiKey = await prisma.apiKey.findFirst({
                where: {
                    userId: user.id,
                    provider: 'claude',
                    isActive: true
                }
            });

            const anthropic = new Anthropic({
                apiKey: process.env.ANTHROPIC_API_KEY || apiKey?.encryptedKey
            });

            const response = await anthropic.messages.create({
                model: 'claude-3-5-haiku-20241022',
                max_tokens: 500,
                messages: [{
                    role: 'user',
                    content: `You are helping a new team member understand an ongoing conversation. Write a brief, friendly summary (2-4 sentences) that:
1. Explains what this conversation is about
2. Mentions any key decisions or outcomes
3. Highlights what the team is currently working on

Thread title: "${thread.title || 'Untitled Conversation'}"

Recent messages:
${conversationText}

Write a welcoming summary for someone just joining:`
                }]
            });

            if (response.content[0].type === 'text') {
                summary = response.content[0].text;
            }
        } catch (error) {
            console.error('AI summary generation failed:', error);
            // Fallback to simple description
            summary = `This is a conversation titled "${thread.title || 'Untitled'}". There have been ${messageCount} messages exchanged. Join to see the full conversation history and collaborate with the team.`;
        }

        return NextResponse.json({
            summary,
            messageCount,
            participants: Array.from(participants),
            startedAt: thread.createdAt,
            lastActivityAt: thread.messages[0]?.createdAt || thread.createdAt
        });
    } catch (error) {
        console.error('Failed to generate thread summary:', error);
        return NextResponse.json(
            { error: 'Failed to generate summary' },
            { status: 500 }
        );
    }
}

// Export with auth wrapper
export const GET = withAuth<any>(async (request: NextRequest, session: any) => {
    const url = new URL(request.url);
    const pathParts = url.pathname.split('/');
    const threadIdIndex = pathParts.indexOf('threads') + 1;
    const threadId = pathParts[threadIdIndex];

    return handleGET(request, session, { id: threadId });
});
