import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { githubService } from '@/lib/services/code-mode/github.service';

export const dynamic = 'force-dynamic';

/**
 * GET /api/code-mode/repositories/[owner]/[repo]/branches
 * List all branches in repository
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { owner: string; repo: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // List branches
    const branches = await githubService.listBranches(
      session.user.id,
      params.owner,
      params.repo
    );

    return NextResponse.json({ branches, total: branches.length });
  } catch (error) {
    console.error('List branches error:', error);

    if (error instanceof Error && error.message.includes('Not Found')) {
      return NextResponse.json(
        { error: 'Repository not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to list branches' },
      { status: 500 }
    );
  }
}
