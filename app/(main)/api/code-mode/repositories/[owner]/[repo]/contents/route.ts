import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { githubService } from '@/lib/services/code-mode/github.service';

export const dynamic = 'force-dynamic';

/**
 * GET /api/code-mode/repositories/[owner]/[repo]/contents?path=...&ref=...
 * Get file or directory contents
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
    const path = searchParams.get('path') || '';
    const ref = searchParams.get('ref') || undefined;

    // Get contents
    const contents = await githubService.getContents(
      session.user.id,
      params.owner,
      params.repo,
      path,
      ref
    );

    return NextResponse.json({ contents });
  } catch (error) {
    console.error('Get contents error:', error);

    if (error instanceof Error && error.message.includes('Not Found')) {
      return NextResponse.json(
        { error: 'File or directory not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to get contents' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/code-mode/repositories/[owner]/[repo]/contents
 * Create or update a file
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
    const { path, content, message, branch, sha } = body;

    // Validate input
    if (!path || !content || !message || !branch) {
      return NextResponse.json(
        { error: 'Missing required fields: path, content, message, branch' },
        { status: 400 }
      );
    }

    // Update file
    const result = await githubService.updateFile(
      session.user.id,
      params.owner,
      params.repo,
      path,
      content,
      message,
      branch,
      sha
    );

    return NextResponse.json({ result });
  } catch (error) {
    console.error('Update file error:', error);

    if (error instanceof Error && error.message.includes('sha')) {
      return NextResponse.json(
        { error: 'File has been modified. Please provide the latest SHA.' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to update file' },
      { status: 500 }
    );
  }
}
