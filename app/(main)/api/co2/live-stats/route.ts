import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true, organizationId: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get query parameters
    const searchParams = request.nextUrl.searchParams;
    const level = searchParams.get('level') || 'user'; // 'user' or 'organization'
    const since = searchParams.get('since'); // ISO timestamp for incremental updates

    // Calculate date ranges
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay()); // Sunday
    startOfWeek.setHours(0, 0, 0, 0);

    // Build query filter
    const baseFilter: any = {
      timestamp: { gte: startOfToday },
      co2SavedGrams: { gt: 0 } // Only count actual savings
    };

    if (level === 'organization' && user.organizationId) {
      baseFilter.organizationId = user.organizationId;
    } else {
      baseFilter.userId = user.id;
    }

    // Get today's savings
    const todayLogs = await prisma.usageLog.aggregate({
      where: baseFilter,
      _sum: {
        co2SavedGrams: true,
      },
      _count: {
        id: true
      }
    });

    // Get this week's savings
    const weekFilter = { ...baseFilter, timestamp: { gte: startOfWeek } };
    const weekLogs = await prisma.usageLog.aggregate({
      where: weekFilter,
      _sum: {
        co2SavedGrams: true,
      }
    });

    // If 'since' parameter provided, get incremental updates
    let recentUpdates: any[] = [];
    if (since) {
      const sinceDate = new Date(since);
      recentUpdates = await prisma.usageLog.findMany({
        where: {
          ...baseFilter,
          timestamp: { gt: sinceDate }
        },
        select: {
          id: true,
          co2SavedGrams: true,
          timestamp: true,
          model: true
        },
        orderBy: { timestamp: 'desc' },
        take: 10 // Last 10 updates
      });
    }

    // Calculate queries count (estimate from CO2 saved)
    const avgCo2PerQuery = 2.3; // Average savings per optimized query
    const todayQueries = Math.floor((todayLogs._sum.co2SavedGrams || 0) / avgCo2PerQuery);

    // Check for milestones
    const totalSavedToday = todayLogs._sum.co2SavedGrams || 0;
    const currentMilestone = Math.floor(totalSavedToday / 100) * 100;
    const nextMilestone = currentMilestone + 100;
    const progressToNextMilestone = ((totalSavedToday % 100) / 100) * 100;

    return NextResponse.json({
      today: {
        savedGrams: todayLogs._sum.co2SavedGrams || 0,
        queryCount: todayQueries,
        milestone: {
          current: currentMilestone,
          next: nextMilestone,
          progress: progressToNextMilestone
        }
      },
      week: {
        savedGrams: weekLogs._sum.co2SavedGrams || 0
      },
      recentUpdates: recentUpdates.map(update => ({
        id: update.id,
        savedGrams: update.co2SavedGrams,
        timestamp: update.timestamp,
        model: update.model
      })),
      timestamp: now.toISOString()
    });

  } catch (error) {
    console.error('Live CO2 stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch live CO2 stats' },
      { status: 500 }
    );
  }
}
