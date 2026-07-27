import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { githubService } from '@/lib/services/code-mode/github.service';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

/**
 * GET /api/code-mode/status
 * Check GitHub connection status and Code Mode availability
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if Code Mode is enabled
    const codeModeEnabled = process.env.ENABLE_CODE_MODE === 'true';

    if (!codeModeEnabled) {
      return NextResponse.json({
        enabled: false,
        message: 'Code Mode is disabled. Set ENABLE_CODE_MODE=true to enable.',
      });
    }

    // Check GitHub OAuth configuration
    const githubConfigured =
      !!process.env.GITHUB_CLIENT_ID && !!process.env.GITHUB_CLIENT_SECRET;

    if (!githubConfigured) {
      return NextResponse.json({
        enabled: true,
        configured: false,
        message: 'GitHub OAuth not configured. Please set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET.',
      });
    }

    // Check if user has connected GitHub
    const connection = await githubService.getConnection(session.user.id);

    if (!connection) {
      return NextResponse.json({
        enabled: true,
        configured: true,
        connected: false,
        message: 'GitHub not connected. Please connect your GitHub account.',
      });
    }

    // Test GitHub connection by fetching user info
    try {
      const octokit = await githubService.getOctokit(session.user.id);
      const { data: githubUser } = await octokit.users.getAuthenticated();

      // Fetch actual repository count from GitHub API
      let repositoryCount = 0;
      try {
        const { data: repos } = await octokit.repos.listForAuthenticatedUser({
          per_page: 1,
          page: 1,
        });
        // GitHub returns total count in the response headers or we can count
        // For simplicity, let's fetch all repos (limited to reasonable number)
        const { data: allRepos } = await octokit.repos.listForAuthenticatedUser({
          per_page: 100,
        });
        repositoryCount = allRepos.length;
      } catch (repoError) {
        console.error('Failed to fetch repositories:', repoError);
        repositoryCount = 0;
      }

      // Get commit count from database (only counts synced commits)
      const commitCount = await prisma.codeCommit.count({
        where: {
          repository: {
            connectionId: connection.id,
          },
        },
      });

      return NextResponse.json({
        enabled: true,
        configured: true,
        connected: true,
        valid: true,
        user: {
          login: githubUser.login,
          name: githubUser.name,
          avatar: githubUser.avatar_url,
          email: githubUser.email,
        },
        stats: {
          repositories: repositoryCount,
          commits: commitCount,
          lastSync: connection.lastSyncAt,
        },
        scopes: connection.scopes,
      });
    } catch (error) {
      // Connection exists but token is invalid
      return NextResponse.json({
        enabled: true,
        configured: true,
        connected: true,
        valid: false,
        message: 'GitHub token is invalid or expired. Please reconnect your account.',
      });
    }
  } catch (error) {
    console.error('Status check error:', error);
    return NextResponse.json(
      { error: 'Failed to check status' },
      { status: 500 }
    );
  }
}
