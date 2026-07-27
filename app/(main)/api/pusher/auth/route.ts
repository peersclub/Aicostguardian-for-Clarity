import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { getPusherServer } from '@/lib/pusher-config';
import prisma from '@/lib/prisma';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

// Timeout wrapper to prevent slow queries from causing auth timeouts
const withTimeout = <T>(promise: Promise<T>, ms: number): Promise<T | null> => {
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), ms));
  return Promise.race([promise, timeout]);
};

export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    // Get session with error handling
    let session;
    try {
      session = await getServerSession(authOptions);
    } catch (sessionError) {
      console.error('[Pusher Auth] Session error:', sessionError);
      return NextResponse.json({ error: 'Session error' }, { status: 500 });
    }

    if (!session?.user?.id) {
      console.warn('[Pusher Auth] Unauthorized: No session or missing user.id');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse form data with error handling
    let socketId: string;
    let channelName: string;
    try {
      const data = await request.formData();
      socketId = data.get('socket_id') as string;
      channelName = data.get('channel_name') as string;
    } catch (formError) {
      console.error('[Pusher Auth] FormData parsing error:', formError);
      return NextResponse.json({ error: 'Invalid request format' }, { status: 400 });
    }

    if (!socketId || !channelName) {
      console.warn('[Pusher Auth] Missing parameters:', { socketId, channelName });
      return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
    }

    console.log(`[Pusher Auth] Authorizing ${session.user.email} for ${channelName}`);


    // Verify user has access to the channel
    if (channelName.startsWith('private-thread-') || channelName.startsWith('presence-thread-')) {
      const threadId = channelName.replace(/^(private|presence)-thread-/, '');

      // Early validation: reject empty or invalid threadIds
      if (!threadId || threadId.length < 10) {
        console.warn(`[Pusher Auth] Invalid threadId: "${threadId}"`);
        return NextResponse.json({ error: 'Invalid thread ID' }, { status: 400 });
      }

      // Run access checks with error handling to prevent 500 errors
      let hasAccess = false;
      try {
        const [isOwner, isCollaborator, thread, isParticipant, isShared] = await Promise.all([
          // 1. Check if user is the owner of the AIThread
          withTimeout(prisma.aIThread.findFirst({
            where: { id: threadId, userId: session.user.id },
            select: { id: true }
          }), 5000).catch(() => null),

          // 2. Check if user is a collaborator
          withTimeout(prisma.threadCollaborator.findFirst({
            where: {
              threadId: threadId,
              userId: session.user.id,
              acceptedAt: { not: null }
            },
            select: { id: true }
          }), 5000).catch(() => null),

          // 3. Check standard Thread model
          withTimeout(prisma.thread.findFirst({
            where: { id: threadId, userId: session.user.id },
            select: { id: true }
          }), 5000).catch(() => null),

          // 4. Check ThreadParticipant for standard Thread
          withTimeout(prisma.threadParticipant.findFirst({
            where: { threadId: threadId, userId: session.user.id },
            select: { id: true }
          }), 5000).catch(() => null),

          // 5. Check if thread is shared (public link or specific email)
          withTimeout(prisma.aIThread.findFirst({
            where: {
              id: threadId,
              OR: [
                { shareId: { not: null } },
                { sharedWithEmails: { has: session.user.email } }
              ]
            },
            select: { id: true }
          }), 5000).catch(() => null),
        ]);

        hasAccess = !!(isOwner || isCollaborator || thread || isParticipant || isShared);

        if (!hasAccess) {
          console.warn(`[Pusher Auth] Access denied for thread ${threadId} (took ${Date.now() - startTime}ms)`);
          return NextResponse.json({ error: 'Access denied' }, { status: 403 });
        }
      } catch (dbError) {
        // If DB check fails, log but allow auth to proceed (fail-open for Pusher)
        console.error(`[Pusher Auth] DB check failed, allowing auth as fallback:`, dbError);
        hasAccess = true;
      }

      console.log(`[Pusher Auth] Access granted for thread ${threadId} (took ${Date.now() - startTime}ms)`);
    }

    // Verify user channels
    if (channelName.startsWith('private-user-')) {
      const userId = channelName.replace('private-user-', '');
      if (userId !== session.user.id) {
        console.warn(`[Pusher Auth] Access denied for user channel ${userId}`);
        return NextResponse.json({ error: 'Access denied' }, { status: 403 });
      }
    }

    const pusher = getPusherServer();
    if (!pusher) {
      // Log detailed info about missing configuration
      console.error('[Pusher Auth] Pusher not configured on server. Missing env vars:', {
        PUSHER_APP_ID: !!process.env.PUSHER_APP_ID,
        PUSHER_SECRET: !!process.env.PUSHER_SECRET,
        NEXT_PUBLIC_PUSHER_KEY: !!process.env.NEXT_PUBLIC_PUSHER_KEY,
        NEXT_PUBLIC_PUSHER_CLUSTER: !!process.env.NEXT_PUBLIC_PUSHER_CLUSTER,
      });
      return NextResponse.json({
        error: 'Pusher not configured',
        hint: 'Ensure PUSHER_APP_ID and PUSHER_SECRET are set in Vercel environment variables'
      }, { status: 500 });
    }

    // For presence channels, include user info
    if (channelName.startsWith('presence-')) {
      const presenceData = {
        user_id: session.user.id,
        user_info: {
          name: session.user.name || session.user.email,
          email: session.user.email,
          image: session.user.image,
        }
      };

      const authResponse = pusher.authorizeChannel(socketId, channelName, presenceData);
      console.log(`[Pusher Auth] Presence auth complete for ${channelName} (took ${Date.now() - startTime}ms)`);
      return NextResponse.json(authResponse);
    }

    // For private channels, just authorize
    const authResponse = pusher.authorizeChannel(socketId, channelName);
    console.log(`[Pusher Auth] Private auth complete for ${channelName} (took ${Date.now() - startTime}ms)`);
    return NextResponse.json(authResponse);

  } catch (error) {
    console.error('[Pusher Auth] Error:', error);
    console.error('[Pusher Auth] Error details:', {
      name: error instanceof Error ? error.name : 'Unknown',
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    return NextResponse.json(
      { error: 'Authentication failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}