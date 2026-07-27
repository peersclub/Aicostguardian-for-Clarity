import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { aiCodeService } from '@/lib/services/code-mode/ai-code.service';

export const dynamic = 'force-dynamic';

/**
 * POST /api/code-mode/ai/generate
 * Generate code using AI from natural language prompt
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { prompt, language, context, existingCode, fileName } = body;

    // Validate input
    if (!prompt || !prompt.trim()) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    if (!language) {
      return NextResponse.json(
        { error: 'Programming language is required' },
        { status: 400 }
      );
    }

    // Generate code
    const result = await aiCodeService.generateCode({
      prompt,
      language,
      context,
      existingCode,
      fileName,
    });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error('AI code generation error:', error);

    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return NextResponse.json(
          { error: 'AI service not configured. Please set ANTHROPIC_API_KEY.' },
          { status: 503 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Failed to generate code' },
      { status: 500 }
    );
  }
}
