import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { aiCodeService } from '@/lib/services/code-mode/ai-code.service';

export const dynamic = 'force-dynamic';

/**
 * POST /api/code-mode/ai/refactor
 * Get refactoring suggestions for code
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { code, language } = body;

    // Validate input
    if (!code || !code.trim()) {
      return NextResponse.json(
        { error: 'Code is required' },
        { status: 400 }
      );
    }

    if (!language) {
      return NextResponse.json(
        { error: 'Programming language is required' },
        { status: 400 }
      );
    }

    // Get refactoring suggestions
    const result = await aiCodeService.suggestRefactoring(code, language);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error('AI refactoring suggestion error:', error);

    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return NextResponse.json(
          { error: 'AI service not configured. Please set ANTHROPIC_API_KEY.' },
          { status: 503 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Failed to generate refactoring suggestions' },
      { status: 500 }
    );
  }
}
