import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { githubService } from '@/lib/services/code-mode/github.service';

export const dynamic = 'force-dynamic';

/**
 * GET /api/code-mode/github/repositories
 * List user's GitHub repositories
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if GitHub is connected
    const connection = await githubService.getConnection(session.user.id);

    if (!connection) {
      return NextResponse.json(
        { error: 'GitHub not connected' },
        { status: 400 }
      );
    }

    // List repositories
    const repositories = await githubService.listRepositories(session.user.id);

    return NextResponse.json({
      repositories,
      total: repositories.length,
    });
  } catch (error) {
    console.error('List repositories error:', error);

    // Check if it's an authentication error
    if (error instanceof Error && error.message.includes('Bad credentials')) {
      return NextResponse.json(
        { error: 'GitHub authentication failed. Please reconnect your account.' },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to list repositories' },
      { status: 500 }
    );
  }
}
