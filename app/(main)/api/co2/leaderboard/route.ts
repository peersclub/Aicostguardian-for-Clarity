import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { co2AggregationService } from '@/lib/services/co2-aggregation.service';

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as any;

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const orgId = searchParams.get('orgId') || session.user.organizationId;
    const limit = parseInt(searchParams.get('limit') || '10');
    const period = searchParams.get('period') as 'weekly' | 'monthly' || 'monthly';

    if (!orgId) {
      return NextResponse.json(
        { error: 'Organization ID required' },
        { status: 400 }
      );
    }

    // Get leaderboard
    const leaderboard = await co2AggregationService.getCo2Leaderboard(
      orgId,
      limit,
      period
    );

    // Find current user's position if not in top list
    let currentUserPosition = null;
    const currentUserInList = leaderboard.find(entry => entry.userId === session.user.id);

    if (!currentUserInList) {
      // Get current user's stats
      const userStats = await co2AggregationService.aggregateUserCo2(
        session.user.id,
        period
      );

      // Find position (this is simplified - in production you'd do a proper query)
      currentUserPosition = {
        rank: '10+', // Placeholder
        userId: session.user.id,
        userName: session.user.name || 'You',
        userImage: session.user.image,
        totalCo2Grams: userStats.totalCo2Grams,
        queryCount: userStats.queryCount,
        avgCo2PerQuery: userStats.queryCount > 0
          ? userStats.totalCo2Grams / userStats.queryCount
          : 0,
        trend: 'stable' as const,
        changePercent: 0,
      };
    }

    return NextResponse.json({
      period,
      organizationId: orgId,
      leaderboard,
      currentUserPosition: currentUserPosition || currentUserInList,
      stats: {
        totalUsers: leaderboard.length,
        avgCo2PerUser: leaderboard.reduce((sum, entry) => sum + entry.totalCo2Grams, 0) / leaderboard.length,
        topPerformer: leaderboard[0],
      }
    });

  } catch (error) {
    console.error('Error fetching CO2 leaderboard:', error);
    return NextResponse.json(
      { error: 'Failed to fetch leaderboard' },
      { status: 500 }
    );
  }
}