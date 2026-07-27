import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { githubService } from '@/lib/services/code-mode/github.service';

export const dynamic = 'force-dynamic';

/**
 * GET /api/code-mode/github/callback
 * Handles GitHub OAuth callback
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      // Redirect to login if not authenticated
      return NextResponse.redirect(new URL('/auth/signin', req.url));
    }

    const searchParams = req.nextUrl.searchParams;
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const error = searchParams.get('error');

    // Check for OAuth error
    if (error) {
      console.error('GitHub OAuth error:', error);
      return NextResponse.redirect(
        new URL(`/aioptimise?error=github_oauth_${error}`, req.url)
      );
    }

    // Validate code
    if (!code) {
      return NextResponse.redirect(
        new URL('/aioptimise?error=missing_code', req.url)
      );
    }

    // TODO: Verify state for CSRF protection
    // For now, we'll skip this but should implement proper state validation

    // Exchange code for access token
    const { accessToken, scope } = await githubService.exchangeCodeForToken(code);

    // Get GitHub user information
    const githubUser = await githubService.getAuthenticatedUser(accessToken);

    // Save connection to database
    await githubService.saveConnection(
      session.user.id,
      accessToken,
      githubUser,
      scope
    );

    // Redirect back to AIOptimise with success
    return NextResponse.redirect(
      new URL('/aioptimise?github=connected', req.url)
    );
  } catch (error) {
    console.error('GitHub callback error:', error);
    return NextResponse.redirect(
      new URL('/aioptimise?error=github_connection_failed', req.url)
    );
  }
}
