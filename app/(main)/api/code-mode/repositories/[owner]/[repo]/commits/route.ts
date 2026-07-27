import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { githubService } from '@/lib/services/code-mode/github.service';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

/**
 * POST /api/code-mode/repositories/[owner]/[repo]/commits
 * Create a commit with multiple file changes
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
    const { message, branch, files } = body;

    // Validate input
    if (!message || !branch || !files || !Array.isArray(files) || files.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields: message, branch, files (array)' },
        { status: 400 }
      );
    }

    // Check max files limit
    const maxFiles = parseInt(process.env.MAX_FILES_PER_COMMIT || '50');
    if (files.length > maxFiles) {
      return NextResponse.json(
        { error: `Maximum ${maxFiles} files per commit` },
        { status: 400 }
      );
    }

    // Create commit
    const commit = await githubService.createCommit(
      session.user.id,
      params.owner,
      params.repo,
      {
        message,
        branch,
        files,
      }
    );

    // Save commit to database
    const connection = await githubService.getConnection(session.user.id);
    if (connection) {
      const repo = await prisma.gitHubRepository.findFirst({
        where: {
          connectionId: connection.id,
          fullName: `${params.owner}/${params.repo}`,
        },
      });

      if (repo) {
        await prisma.codeCommit.create({
          data: {
            repositoryId: repo.id,
            sha: commit.sha,
            message,
            authorId: session.user.id,
            branchName: branch,
            filesChanged: files.length,
            additions: 0, // Would need to calculate from diff
            deletions: 0, // Would need to calculate from diff
            aiGenerated: body.aiGenerated || false,
            aiProvider: body.aiProvider,
          },
        });
      }
    }

    return NextResponse.json({ commit });
  } catch (error) {
    console.error('Create commit error:', error);

    if (error instanceof Error && error.message.includes('reference')) {
      return NextResponse.json(
        { error: 'Branch not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create commit' },
      { status: 500 }
    );
  }
}
