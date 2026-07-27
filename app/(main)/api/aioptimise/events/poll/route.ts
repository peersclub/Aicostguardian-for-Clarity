import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { userService } from '@/lib/core/user.service';

// Temporary stubs until event polling is fully implemented
const hasPendingEvents = (userId: string, since?: string): boolean => false;
const getPendingEvents = (userId: string, since?: string): any[] => [];

// Force dynamic rendering
export const dynamic = 'force-dynamic';

/**
 * GET /api/aioptimise/events/poll
 * Poll for pending collaboration events
 *
 * Query params:
 * - since: ISO timestamp to get events after this time
 * - wait: Long polling timeout in seconds (default: 0, max: 30)
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Ensure user exists
    const user = await userService.ensureUser({
      email: session.user.email,
      name: session.user.name,
      image: session.user.image
    });

    const searchParams = req.nextUrl.searchParams;
    const since = searchParams.get('since') || undefined;
    const wait = Math.min(parseInt(searchParams.get('wait') || '0'), 30); // Max 30 seconds

    // Long polling: wait for events if none immediately available
    if (wait > 0) {
      const pollInterval = 500; // Check every 500ms
      const maxAttempts = (wait * 1000) / pollInterval;

      for (let i = 0; i < maxAttempts; i++) {
        if (hasPendingEvents(user.id, since)) {
          break;
        }
        await new Promise(resolve => setTimeout(resolve, pollInterval));
      }
    }

    // Get events
    const events = getPendingEvents(user.id, since);

    return NextResponse.json({
      events,
      count: events.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Failed to poll events:', error);
    return NextResponse.json(
      { error: 'Failed to poll events' },
      { status: 500 }
    );
  }
}
