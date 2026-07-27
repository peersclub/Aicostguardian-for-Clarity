import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { aiCodeService } from '@/lib/services/code-mode/ai-code.service';

export const dynamic = 'force-dynamic';

/**
 * POST /api/code-mode/ai/documentation
 * Generate documentation for code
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

    // Generate documentation
    const documentation = await aiCodeService.generateDocumentation(code, language);

    return NextResponse.json({
      success: true,
      documentation,
    });
  } catch (error) {
    console.error('AI documentation generation error:', error);

    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return NextResponse.json(
          { error: 'AI service not configured. Please set ANTHROPIC_API_KEY.' },
          { status: 503 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Failed to generate documentation' },
      { status: 500 }
    );
  }
}
