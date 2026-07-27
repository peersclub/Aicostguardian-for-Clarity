import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';
import { ProjectType } from '@prisma/client';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if stats are requested (optimization: combine with compress endpoint)
    const { searchParams } = new URL(req.url);
    const includeStats = searchParams.get('includeStats') === 'true';

    // Build dynamic include based on what's needed
    const includeClause: any = {
      context: {
        include: {
          lastEditor: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true
            }
          }
        }
      }
    };

    // If stats requested, also include message count (lightweight)
    if (includeStats) {
      includeClause.messages = {
        select: { id: true }
      };
    }

    // Check if user has access to the thread
    const thread = await prisma.aIThread.findUnique({
      where: {
        id: params.id,
        OR: [
          { userId: session.user.id },
          {
            collaborators: {
              some: { userId: session.user.id }
            }
          }
        ]
      },
      include: includeClause
    });

    if (!thread) {
      return NextResponse.json({ error: 'Thread not found' }, { status: 404 });
    }

    // If no context exists, create a default one using template
    if (!thread.context) {
      const defaultContext = await prisma.threadContext.create({
        data: {
          threadId: params.id,
          projectName: 'Chat - General conversation',
          projectType: ProjectType.GENERAL,
          systemPrompt: 'You are a helpful AI assistant designed to assist with general conversations and everyday tasks. Be conversational, friendly, and provide clear, helpful responses.',
          instructions: 'Help the user with general questions, casual conversations, and everyday tasks. Maintain a friendly and approachable tone.',
          defaultModel: 'gpt-4o-mini',
          defaultProvider: 'openai',
          temperature: 0.7,
          maxTokens: 4000,
          contextWindow: 8000,
          memoryEnabled: true,
          memorySize: 50,
          allowEditing: true,
          requireApproval: false,
          projectGoals: 'Provide helpful assistance for general topics and conversations',
          expectedOutcome: 'Clear, friendly, and helpful responses to user questions',
          keywords: ['general', 'conversation', 'chat', 'help'],
          version: 1
        },
        include: {
          lastEditor: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true
            }
          }
        }
      });

      // If stats requested, return with stats (empty for new context)
      if (includeStats) {
        return NextResponse.json({
          context: defaultContext,
          stats: {
            compressionCount: 0,
            lastCompressedAt: null,
            originalTokens: null,
            compressedTokens: null,
            compressionHistory: [],
            messageCount: 0,
            hasContext: false
          }
        });
      }

      return NextResponse.json(defaultContext);
    }

    // If stats requested, combine context with compression stats
    if (includeStats) {
      let contextData = thread.context as any;
      const messages = (thread as any).messages || [];

      // If contextMarkdown is missing but we have messages, generate it on the fly
      if ((!contextData || !contextData.contextMarkdown) && messages.length > 0) {
        try {
          const { contextService } = await import('@/lib/services/context.service');
          const generatedMarkdown = await contextService.generateContextMarkdown(params.id);

          if (contextData) {
            // Update existing context in DB
            await contextService.updateContextMarkdown(params.id, generatedMarkdown);
            contextData.contextMarkdown = generatedMarkdown;
          } else {
            // Just return it for display if context record doesn't exist yet
            // (We won't create the full record here to avoid side effects, but frontend needs the data)
            contextData = { contextMarkdown: generatedMarkdown };
          }
        } catch (err) {
          console.error('Failed to generate context markdown on fly:', err);
        }
      }

      return NextResponse.json({
        context: contextData || thread.context,
        stats: {
          compressionCount: contextData?.compressionCount || 0,
          lastCompressedAt: contextData?.lastCompressedAt,
          originalTokens: contextData?.originalTokens,
          compressedTokens: contextData?.compressedTokens,
          compressionHistory: contextData?.compressionHistory || [],
          messageCount: messages.length,
          hasContext: messages.length > 0
        }
      });
    }

    return NextResponse.json(thread.context);
  } catch (error) {
    console.error('Failed to get thread context:', error);
    return NextResponse.json(
      { error: 'Failed to get thread context' },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();

    // Check if user has editing permission
    const thread = await prisma.aIThread.findUnique({
      where: {
        id: params.id,
        OR: [
          { userId: session.user.id },
          {
            collaborators: {
              some: {
                userId: session.user.id,
                role: { in: ['EDITOR', 'ADMIN'] }
              }
            }
          }
        ]
      },
      include: {
        context: true
      }
    });

    if (!thread) {
      return NextResponse.json({ error: 'Thread not found or insufficient permissions' }, { status: 404 });
    }

    // Validate the data
    const allowedFields = [
      'projectName',
      'projectType',
      'systemPrompt',
      'instructions',
      'defaultModel',
      'defaultProvider',
      'temperature',
      'maxTokens',
      'topP',
      'contextWindow',
      'memoryEnabled',
      'memorySize',
      'allowEditing',
      'requireApproval',
      'category',
      'keywords',
      'projectGoals',
      'expectedOutcome'
    ];

    const updateData: any = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    // Add versioning and edit tracking
    updateData.lastEditedBy = session.user.id;
    updateData.lastEditedAt = new Date();
    updateData.version = { increment: 1 };

    let context;
    if (thread.context) {
      // Update existing context
      context = await prisma.threadContext.update({
        where: { threadId: params.id },
        data: updateData,
        include: {
          lastEditor: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true
            }
          }
        }
      });
    } else {
      // Create new context
      context = await prisma.threadContext.create({
        data: {
          threadId: params.id,
          ...updateData,
          version: 1
        },
        include: {
          lastEditor: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true
            }
          }
        }
      });
    }

    return NextResponse.json(context);
  } catch (error) {
    console.error('Failed to update thread context:', error);
    return NextResponse.json(
      { error: 'Failed to update thread context' },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();

    // Check if user owns the thread
    const thread = await prisma.aIThread.findUnique({
      where: {
        id: params.id,
        userId: session.user.id
      }
    });

    if (!thread) {
      return NextResponse.json({ error: 'Thread not found or insufficient permissions' }, { status: 404 });
    }

    // Create initial context for the thread
    const context = await prisma.threadContext.create({
      data: {
        threadId: params.id,
        projectName: body.projectName || thread.title,
        projectType: body.projectType || ProjectType.GENERAL,
        systemPrompt: body.systemPrompt,
        instructions: body.instructions,
        defaultModel: body.defaultModel || 'gpt-4o-mini',
        defaultProvider: body.defaultProvider || 'openai',
        temperature: body.temperature ?? 0.7,
        maxTokens: body.maxTokens ?? 4000,
        topP: body.topP ?? 1.0,
        contextWindow: body.contextWindow ?? 8000,
        memoryEnabled: body.memoryEnabled ?? true,
        memorySize: body.memorySize ?? 50,
        allowEditing: body.allowEditing ?? true,
        requireApproval: body.requireApproval ?? false,
        category: body.category,
        keywords: body.keywords || [],
        projectGoals: body.projectGoals,
        expectedOutcome: body.expectedOutcome,
        lastEditedBy: session.user.id,
        lastEditedAt: new Date(),
        version: 1
      },
      include: {
        lastEditor: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        }
      }
    });

    return NextResponse.json(context);
  } catch (error) {
    console.error('Failed to create thread context:', error);
    return NextResponse.json(
      { error: 'Failed to create thread context' },
      { status: 500 }
    );
  }
}