import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { githubService } from '@/lib/services/code-mode/github.service';

export const dynamic = 'force-dynamic';

/**
 * POST /api/code-mode/sync
 * Sync a repository from GitHub to database
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { owner, repo } = body;

    // Validate input
    if (!owner || !repo) {
      return NextResponse.json(
        { error: 'Missing required fields: owner, repo' },
        { status: 400 }
      );
    }

    // Get user's GitHub connection
    const connection = await githubService.getConnection(session.user.id);

    if (!connection) {
      return NextResponse.json(
        { error: 'GitHub not connected' },
        { status: 400 }
      );
    }

    // Sync repository
    const repository = await githubService.syncRepository(
      session.user.id,
      connection.id,
      owner,
      repo
    );

    return NextResponse.json({
      repository: {
        id: repository.id,
        fullName: repository.fullName,
        defaultBranch: repository.defaultBranch,
        isPrivate: repository.isPrivate,
        lastSyncAt: repository.lastSyncAt,
      },
      message: 'Repository synced successfully',
    });
  } catch (error) {
    console.error('Sync repository error:', error);

    if (error instanceof Error && error.message.includes('Not Found')) {
      return NextResponse.json(
        { error: 'Repository not found or you don\'t have access' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to sync repository' },
      { status: 500 }
    );
  }
}
