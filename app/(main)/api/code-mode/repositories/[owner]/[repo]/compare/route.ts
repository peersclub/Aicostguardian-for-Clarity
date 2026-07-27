import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { githubService } from '@/lib/services/code-mode/github.service';

export const dynamic = 'force-dynamic';

/**
 * GET /api/code-mode/repositories/[owner]/[repo]/compare?base=...&head=...
 * Compare two commits, branches, or tags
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

    const searchParams = req.nextUrl.searchParams;
    const base = searchParams.get('base');
    const head = searchParams.get('head');

    // Validate input
    if (!base || !head) {
      return NextResponse.json(
        { error: 'Missing required parameters: base, head' },
        { status: 400 }
      );
    }

    const octokit = await githubService.getOctokit(session.user.id);

    // Compare commits
    const { data: comparison } = await octokit.repos.compareCommits({
      owner: params.owner,
      repo: params.repo,
      base,
      head,
    });

    return NextResponse.json({
      comparison: {
        status: comparison.status,
        aheadBy: comparison.ahead_by,
        behindBy: comparison.behind_by,
        totalCommits: comparison.total_commits,
        baseCommit: {
          sha: comparison.base_commit.sha,
          url: comparison.base_commit.url,
          commit: {
            message: comparison.base_commit.commit.message,
            author: {
              name: comparison.base_commit.commit.author?.name,
              email: comparison.base_commit.commit.author?.email,
              date: comparison.base_commit.commit.author?.date,
            },
          },
        },
        commits: comparison.commits.map(commit => ({
          sha: commit.sha,
          url: commit.url,
          message: commit.commit.message,
          author: {
            name: commit.commit.author?.name,
            email: commit.commit.author?.email,
            date: commit.commit.author?.date,
            login: commit.author?.login,
            avatar: commit.author?.avatar_url,
          },
        })),
        files: comparison.files?.map(file => ({
          sha: file.sha,
          filename: file.filename,
          status: file.status,
          additions: file.additions,
          deletions: file.deletions,
          changes: file.changes,
          patch: file.patch,
          blobUrl: file.blob_url,
          rawUrl: file.raw_url,
          contentsUrl: file.contents_url,
        })),
        stats: {
          additions: comparison.files?.reduce((sum, f) => sum + f.additions, 0) || 0,
          deletions: comparison.files?.reduce((sum, f) => sum + f.deletions, 0) || 0,
          total: comparison.files?.reduce((sum, f) => sum + f.changes, 0) || 0,
        },
      },
    });
  } catch (error) {
    console.error('Compare commits error:', error);

    if (error instanceof Error) {
      if (error.message.includes('Not Found')) {
        return NextResponse.json(
          { error: 'Base or head commit not found' },
          { status: 404 }
        );
      }

      if (error.message.includes('no common ancestor')) {
        return NextResponse.json(
          { error: 'No common ancestor between base and head' },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Failed to compare commits' },
      { status: 500 }
    );
  }
}
