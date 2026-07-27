import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/api/with-auth';
import { prisma } from '@/lib/prisma';
import { userService } from '@/lib/core/user.service';
import Anthropic from '@anthropic-ai/sdk';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

interface CompressionHistoryEntry {
  timestamp: string;
  originalLength: number;
  compressedLength: number;
  originalTokens: number;
  compressedTokens: number;
  method: string;
  compressedBy: string;
}

/**
 * POST /api/aioptimise/threads/[id]/context/compress
 * Compress thread context using AI to create a summary
 * Similar to Claude Code's conversation compression
 */
async function handlePOST(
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

    // Check if user has access to the thread
    const thread = await prisma.aIThread.findUnique({
      where: {
        id: params.id,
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
      },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
          take: 100, // Limit to last 100 messages for compression
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        },
        context: true
      }
    });

    if (!thread) {
      return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
    }

    // Build context markdown from messages using shared service
    const { contextService } = await import('@/lib/services/context.service');
    const contextMarkdown = await contextService.generateContextMarkdown(params.id);

    // Calculate token estimates (rough approximation: 1 token ≈ 4 chars)
    const originalTokens = Math.ceil(contextMarkdown.length / 4);

    // Use Claude to compress the context
    let compressedContext = '';
    let compressedTokens = 0;

    try {
      // Get user's Anthropic API key
      const apiKey = await prisma.apiKey.findFirst({
        where: {
          userId: user.id,
          provider: 'claude',
          isActive: true
        }
      });

      if (!apiKey || !apiKey.encryptedKey) {
        return NextResponse.json(
          { error: 'No active Anthropic API key found. Please configure your API keys.' },
          { status: 400 }
        );
      }

      // Decrypt API key (you need to implement this based on your encryption method)
      const anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY || apiKey.encryptedKey // Fallback to env if decryption not available
      });

      const compressionPrompt = `You are a conversation summarizer. Analyze the following chat thread and create a comprehensive but concise summary that preserves all critical information, decisions, code snippets, and context.

The summary should:
1. Preserve key technical details, code snippets, and decisions
2. Maintain chronological flow of important events
3. Keep relevant context that would be needed to continue the conversation
4. Remove redundant information and pleasantries
5. Format as clean markdown

Original conversation:
${contextMarkdown}

Create a compressed summary that maintains all essential information while reducing token usage by at least 50%.`;

      const response = await anthropic.messages.create({
        model: 'claude-3-5-haiku-20241022',
        max_tokens: 4096,
        messages: [{
          role: 'user',
          content: compressionPrompt
        }]
      });

      if (response.content[0].type === 'text') {
        compressedContext = response.content[0].text;
        compressedTokens = Math.ceil(compressedContext.length / 4);
      }
    } catch (error) {
      console.error('AI compression failed:', error);
      // Fallback to simple truncation if AI fails
      compressedContext = contextMarkdown.slice(0, Math.floor(contextMarkdown.length * 0.5));
      compressedContext += '\n\n*[Context truncated due to compression error]*';
      compressedTokens = Math.ceil(compressedContext.length / 4);
    }

    // Get existing compression history
    const existingHistory = ((thread.context as any)?.compressionHistory as CompressionHistoryEntry[]) || [];

    // Add new compression event to history
    const newHistoryEntry: CompressionHistoryEntry = {
      timestamp: new Date().toISOString(),
      originalLength: contextMarkdown.length,
      compressedLength: compressedContext.length,
      originalTokens,
      compressedTokens,
      method: 'ai-powered',
      compressedBy: user.id
    };

    const updatedHistory = [...existingHistory, newHistoryEntry];

    // Update context in database
    let context;
    if (thread.context) {
      context = await prisma.threadContext.update({
        where: { threadId: params.id },
        data: {
          contextMarkdown,
          compressedContext,
          compressionHistory: updatedHistory as any,
          lastCompressedAt: new Date(),
          compressionCount: { increment: 1 },
          originalTokens,
          compressedTokens,
          lastEditedBy: user.id,
          lastEditedAt: new Date()
        }
      });
    } else {
      // Create new context if it doesn't exist
      context = await prisma.threadContext.create({
        data: {
          threadId: params.id,
          projectName: thread.title,
          contextMarkdown,
          compressedContext,
          compressionHistory: updatedHistory as any,
          lastCompressedAt: new Date(),
          compressionCount: 1,
          originalTokens,
          compressedTokens,
          lastEditedBy: user.id,
          lastEditedAt: new Date()
        }
      });
    }

    return NextResponse.json({
      success: true,
      context,
      stats: {
        originalLength: contextMarkdown.length,
        compressedLength: compressedContext.length,
        originalTokens,
        compressedTokens,
        compressionRatio: ((compressedTokens / originalTokens) * 100).toFixed(1) + '%',
        tokensSaved: originalTokens - compressedTokens
      }
    });
  } catch (error) {
    console.error('Failed to compress context:', error);
    return NextResponse.json(
      { error: 'Failed to compress context' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/aioptimise/threads/[id]/context/compress
 * Get compression statistics for a thread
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

    const thread = await prisma.aIThread.findUnique({
      where: {
        id: params.id,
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
      },
      include: {
        context: true,
        messages: {
          select: { id: true }
        }
      }
    });

    if (!thread) {
      return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
    }

    // Check if there are messages to compress (context can be built from messages)
    const hasContext = thread.messages.length > 0;

    const contextData = thread.context as any;
    return NextResponse.json({
      compressionCount: contextData?.compressionCount || 0,
      lastCompressedAt: contextData?.lastCompressedAt,
      originalTokens: contextData?.originalTokens,
      compressedTokens: contextData?.compressedTokens,
      compressionHistory: contextData?.compressionHistory || [],
      messageCount: thread.messages.length,
      hasContext
    });
  } catch (error) {
    console.error('Failed to get compression stats:', error);
    return NextResponse.json(
      { error: 'Failed to get compression stats' },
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

export const POST = withAuth<any>(async (request: NextRequest, session: any) => {
  const url = new URL(request.url);
  const pathParts = url.pathname.split('/');
  const threadIdIndex = pathParts.indexOf('threads') + 1;
  const threadId = pathParts[threadIdIndex];

  return handlePOST(request, session, { id: threadId });
});
