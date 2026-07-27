import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { githubService } from '@/lib/services/code-mode/github.service';

export const dynamic = 'force-dynamic';

/**
 * GET /api/code-mode/repositories/[owner]/[repo]/search?q=...
 * Search code in repository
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
    const query = searchParams.get('q');

    if (!query) {
      return NextResponse.json(
        { error: 'Missing required parameter: q (search query)' },
        { status: 400 }
      );
    }

    // Search code
    const results = await githubService.searchCode(
      session.user.id,
      query,
      params.owner,
      params.repo
    );

    return NextResponse.json({
      results: results.map(item => ({
        name: item.name,
        path: item.path,
        sha: item.sha,
        url: item.url,
        htmlUrl: item.html_url,
        repository: {
          name: item.repository.name,
          fullName: item.repository.full_name,
        },
        score: item.score,
        textMatches: item.text_matches?.map(match => ({
          objectUrl: match.object_url,
          objectType: match.object_type,
          property: match.property,
          fragment: match.fragment,
          matches: match.matches?.map(m => ({
            text: m.text,
            indices: m.indices,
          })),
        })),
      })),
      total: results.length,
    });
  } catch (error) {
    console.error('Code search error:', error);

    if (error instanceof Error) {
      if (error.message.includes('rate limit')) {
        return NextResponse.json(
          { error: 'Search API rate limit exceeded. Please try again later.' },
          { status: 429 }
        );
      }

      if (error.message.includes('validation failed')) {
        return NextResponse.json(
          { error: 'Invalid search query. Please check your search syntax.' },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Failed to search code' },
      { status: 500 }
    );
  }
}
