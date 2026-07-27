import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { githubService } from '@/lib/services/code-mode/github.service';

export const dynamic = 'force-dynamic';

/**
 * POST /api/code-mode/github/disconnect
 * Disconnect GitHub account
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Disconnect GitHub
    await githubService.disconnect(session.user.id);

    return NextResponse.json({
      success: true,
      message: 'GitHub account disconnected successfully',
    });
  } catch (error) {
    console.error('Disconnect error:', error);
    return NextResponse.json(
      { error: 'Failed to disconnect GitHub account' },
      { status: 500 }
    );
  }
}
