import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { githubService } from '@/lib/services/code-mode/github.service';

export const dynamic = 'force-dynamic';

/**
 * GET /api/code-mode/repositories/[owner]/[repo]/pulls
 * List pull requests in repository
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
    const state = searchParams.get('state') || 'open'; // open, closed, all
    const sort = searchParams.get('sort') || 'created'; // created, updated, popularity
    const perPage = parseInt(searchParams.get('per_page') || '30');

    const octokit = await githubService.getOctokit(session.user.id);

    const { data: pulls } = await octokit.pulls.list({
      owner: params.owner,
      repo: params.repo,
      state: state as 'open' | 'closed' | 'all',
      sort: sort as 'created' | 'updated' | 'popularity',
      per_page: perPage,
    });

    return NextResponse.json({
      pulls: pulls.map(pr => ({
        number: pr.number,
        title: pr.title,
        body: pr.body,
        state: pr.state,
        user: {
          login: pr.user?.login,
          avatar: pr.user?.avatar_url,
        },
        head: {
          ref: pr.head.ref,
          sha: pr.head.sha,
        },
        base: {
          ref: pr.base.ref,
          sha: pr.base.sha,
        },
        createdAt: pr.created_at,
        updatedAt: pr.updated_at,
        mergedAt: pr.merged_at,
        htmlUrl: pr.html_url,
        draft: pr.draft,
        // Note: These fields are only available in pulls.get(), not pulls.list()
        // Using type assertion to access them safely
        mergeable: (pr as any).mergeable ?? null,
        comments: (pr as any).comments ?? 0,
        commits: (pr as any).commits ?? 0,
        additions: (pr as any).additions ?? 0,
        deletions: (pr as any).deletions ?? 0,
        changedFiles: (pr as any).changed_files ?? 0,
      })),
      total: pulls.length,
    });
  } catch (error) {
    console.error('List pull requests error:', error);

    if (error instanceof Error && error.message.includes('Not Found')) {
      return NextResponse.json(
        { error: 'Repository not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to list pull requests' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/code-mode/repositories/[owner]/[repo]/pulls
 * Create a new pull request
 */
export async function POST(
  req: NextRequest,
  { params }: { params: { owner: string; repo: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { title, body: prBody, head, base, draft = false } = body;

    // Validate input
    if (!title || !head || !base) {
      return NextResponse.json(
        { error: 'Missing required fields: title, head, base' },
        { status: 400 }
      );
    }

    // Create pull request
    const pr = await githubService.createPullRequest(
      session.user.id,
      params.owner,
      params.repo,
      title,
      prBody || '',
      head,
      base
    );

    return NextResponse.json({
      pullRequest: {
        number: pr.number,
        title: pr.title,
        body: pr.body,
        state: pr.state,
        htmlUrl: pr.html_url,
        head: {
          ref: pr.head.ref,
          sha: pr.head.sha,
        },
        base: {
          ref: pr.base.ref,
          sha: pr.base.sha,
        },
        createdAt: pr.created_at,
      },
    });
  } catch (error) {
    console.error('Create pull request error:', error);

    if (error instanceof Error) {
      if (error.message.includes('No commits between')) {
        return NextResponse.json(
          { error: 'No changes between branches' },
          { status: 400 }
        );
      }

      if (error.message.includes('pull request already exists')) {
        return NextResponse.json(
          { error: 'Pull request already exists for these branches' },
          { status: 409 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Failed to create pull request' },
      { status: 500 }
    );
  }
}
