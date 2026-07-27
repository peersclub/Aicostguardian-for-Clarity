import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { githubService } from '@/lib/services/code-mode/github.service';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

/**
 * GET /api/code-mode/github/connect
 * Initiates GitHub OAuth flow
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if GitHub OAuth is configured
    if (!process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CLIENT_SECRET) {
      return NextResponse.json(
        { error: 'GitHub OAuth not configured. Please set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET environment variables.' },
        { status: 500 }
      );
    }

    // Generate random state for CSRF protection
    const state = crypto.randomBytes(32).toString('hex');

    // Store state in session (you might want to use Redis or database for this)
    // For now, we'll pass it through and verify in callback
    const authUrl = githubService.getAuthorizationUrl(state);

    return NextResponse.json({
      authUrl,
      state, // Client should store this and pass it back
    });
  } catch (error) {
    console.error('GitHub connect error:', error);
    return NextResponse.json(
      { error: 'Failed to initiate GitHub connection' },
      { status: 500 }
    );
  }
}
