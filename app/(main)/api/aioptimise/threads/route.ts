import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import prisma from '@/lib/prisma';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database - using email for lookup since we need email for external user detection later
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get threads with all new fields including collaborators for external user detection
    // Include both owned threads AND threads where user is a collaborator
    const threads = await prisma.aIThread.findMany({
      where: {
        OR: [
          // Threads owned by the user
          { userId: user.id },
          // Threads where user is a collaborator (accepted invitations)
          {
            collaborators: {
              some: {
                userId: user.id,
                acceptedAt: { not: null }
              }
            }
          }
        ],
        isArchived: false,
      },
      orderBy: [
        { isPinned: 'desc' },
        { lastMessageAt: 'desc' },
      ],
      select: {
        id: true,
        title: true,
        description: true,
        topic: true,
        canvas: true,
        lastMessageAt: true,
        messageCount: true,
        totalCost: true,
        isPinned: true,
        isArchived: true,
        isStarred: true,
        threadType: true,
        hasExternalUsers: true,
        sharedWithEmails: true,
        collaborators: {
          select: {
            id: true,
            userId: true,
            role: true,
            sectionId: true,
            acceptedAt: true, // Required for pending invite check
            lastViewedAt: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true,
              }
            }
          }
        }
      },
    });

    // Helper function to determine if a user is external
    const isExternalUser = (email: string, userEmail: string) => {
      const userDomain = userEmail.split('@')[1];
      const emailDomain = email.split('@')[1];
      return userDomain !== emailDomain;
    };

    // Calculate CO2 emissions for each thread from usage logs
    const threadIds = threads.map(t => t.id);

    // Get all messages with their usageLogIds for these threads
    const messagesWithUsage = await prisma.aIMessage.findMany({
      where: {
        threadId: { in: threadIds },
        usageLogId: { not: null }
      },
      select: {
        threadId: true,
        usageLogId: true,
      }
    });

    // Get CO2 data from usage logs
    const usageLogIds = messagesWithUsage
      .map(m => m.usageLogId)
      .filter((id): id is string => id !== null);

    const usageLogs = await prisma.usageLog.findMany({
      where: {
        id: { in: usageLogIds }
      },
      select: {
        id: true,
        co2EmissionsGrams: true,
      }
    });

    // Create a map of usageLogId -> CO2
    const co2ByUsageLog = new Map(
      usageLogs.map(log => [log.id, log.co2EmissionsGrams || 0])
    );

    // Aggregate CO2 by thread
    const co2Map = new Map<string, number>();
    for (const msg of messagesWithUsage) {
      if (msg.usageLogId) {
        const co2 = co2ByUsageLog.get(msg.usageLogId) || 0;
        co2Map.set(msg.threadId, (co2Map.get(msg.threadId) || 0) + co2);
      }
    }


    // Get unread counts for each thread
    const unreadCounts = await Promise.all(threads.map(async (thread) => {
      const userCollaborator = thread.collaborators.find(c => c.user.email === session.user.email);
      if (!userCollaborator?.lastViewedAt) {
        // If never viewed, everything is unread? Or maybe just new messages?
        // Let's assume if lastViewedAt is null, it's fully unread if it has messages.
        // Or we could treat it as 0 if they just joined? 
        // Logic: if lastViewedAt is null, check if invitedAt exists, maybe count from there?
        // Defaulting to all messages might be noisy. 
        // Let's check if they have accepted. If accepted but null lastViewedAt, maybe count all?
        // For now, let's count all if lastViewedAt is null.
        return {
          threadId: thread.id,
          count: await prisma.aIMessage.count({ where: { threadId: thread.id } })
        };
      }

      const count = await prisma.aIMessage.count({
        where: {
          threadId: thread.id,
          createdAt: { gt: userCollaborator.lastViewedAt }
        }
      });
      return { threadId: thread.id, count };
    }));

    const unreadCountMap = new Map(unreadCounts.map(u => [u.threadId, u.count]));

    // Process threads to detect external users and add required fields
    const threadsWithDefaults = threads.map(thread => {
      // Detect external users from collaborators and shared emails
      const collaboratorEmails = thread.collaborators.map(c => c.user.email);
      const allEmails = [...collaboratorEmails, ...(thread.sharedWithEmails || [])];

      const hasExternalUsers = allEmails.some(email =>
        isExternalUser(email, session.user.email!)
      );

      // Find current user's collaborator record to get sectionId
      const currentUserCollaborator = thread.collaborators.find(c => c.user.email === session.user.email);

      return {
        ...thread,
        totalCo2: co2Map.get(thread.id) || 0,
        hasExternalUsers: hasExternalUsers || thread.hasExternalUsers,
        tags: [],
        isShared: (thread.sharedWithEmails?.length || 0) > 0 || thread.collaborators.length > 0,
        mode: 'standard',
        isLive: false,
        hasError: false,
        sectionId: currentUserCollaborator?.sectionId || null,
        unreadCount: unreadCountMap.get(thread.id) || 0,
      };
    });

    return NextResponse.json({ threads: threadsWithDefaults });
  } catch (error) {
    console.error('Failed to fetch threads:', error);
    return NextResponse.json(
      { error: 'Failed to fetch threads' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      title = 'New Chat',
      description,
      threadType = 'STANDARD',
      sharedWithEmails = [],
      collaborators = []
    } = body;

    // Get user from database using email
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Determine if thread has external users
    const hasExternalUsers = sharedWithEmails.some((email: string) => {
      const userDomain = session.user.email!.split('@')[1];
      const emailDomain = email.split('@')[1];
      return userDomain !== emailDomain;
    });

    // Prepare initial collaborators (owner + requested members)
    const initialCollaborators = [
      {
        userId: user.id,
        role: 'ADMIN',
        invitedBy: user.id,
        acceptedAt: new Date(),
      },
      ...collaborators.map((memberId: string) => ({
        userId: memberId,
        role: 'MEMBER', // Default role for added members
        invitedBy: user.id,
        // Auto-accept for Direct Messages to simulate instant chat
        acceptedAt: threadType === 'DIRECT' ? new Date() : null,
      }))
    ];

    const thread = await prisma.aIThread.create({
      data: {
        userId: user.id,
        title,
        description,
        lastMessageAt: new Date(), // Set initial timestamp for correct sorting
        threadType,
        hasExternalUsers,
        sharedWithEmails,
        collaborators: {
          create: initialCollaborators
        }
      },
      include: {
        collaborators: true
      }
    });

    // Add default values for properties expected by the frontend
    const threadWithDefaults = {
      ...thread,
      tags: [],
      isShared: sharedWithEmails.length > 0,
      collaborators: thread.collaborators,
      mode: body.mode || 'standard',
      isLive: false,
      hasError: false,
      // Add topic and canvas defaults if not present
      topic: null,
      canvas: null,
      sectionId: null
    };

    return NextResponse.json(threadWithDefaults);
  } catch (error) {
    console.error('Failed to create thread:', error);
    return NextResponse.json(
      { error: 'Failed to create thread' },
      { status: 500 }
    );
  }
}