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
    const entityType = searchParams.get('type') as 'user' | 'organization' || 'user';
    const entityId = searchParams.get('id') ||
      (entityType === 'user' ? session.user.id : session.user.organizationId);
    const period = searchParams.get('period') as 'daily' | 'weekly' | 'monthly' || 'daily';
    const limit = parseInt(searchParams.get('limit') || '30');

    if (!entityId) {
      return NextResponse.json(
        { error: 'Entity ID required' },
        { status: 400 }
      );
    }

    // Get trend data
    const trends = await co2AggregationService.getCo2Trends(
      entityType,
      entityId,
      period,
      limit
    );

    // Calculate statistics
    const totalCo2 = trends.reduce((sum, t) => sum + t.co2Grams, 0);
    const avgCo2 = trends.length > 0 ? totalCo2 / trends.length : 0;
    const maxCo2 = Math.max(...trends.map(t => t.co2Grams), 0);
    const minCo2 = Math.min(...trends.map(t => t.co2Grams), Infinity);

    // Calculate trend direction (comparing last 5 data points to previous 5)
    let trendDirection = 'stable';
    if (trends.length >= 10) {
      const recent = trends.slice(-5);
      const previous = trends.slice(-10, -5);
      const recentAvg = recent.reduce((sum, t) => sum + t.co2Grams, 0) / recent.length;
      const previousAvg = previous.reduce((sum, t) => sum + t.co2Grams, 0) / previous.length;

      if (recentAvg < previousAvg * 0.9) {
        trendDirection = 'improving';
      } else if (recentAvg > previousAvg * 1.1) {
        trendDirection = 'worsening';
      }
    }

    return NextResponse.json({
      entityType,
      entityId,
      period,
      trends,
      statistics: {
        totalCo2,
        avgCo2,
        maxCo2,
        minCo2,
        dataPoints: trends.length,
        trendDirection
      }
    });

  } catch (error) {
    console.error('Error fetching CO2 trends:', error);
    return NextResponse.json(
      { error: 'Failed to fetch trends' },
      { status: 500 }
    );
  }
}