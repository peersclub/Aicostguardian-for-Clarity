import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get current day usage (today 00:00 to now)
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const currentDayUsage = await prisma.usage.findMany({
      where: {
        userId: user.id,
        timestamp: {
          gte: startOfDay
        }
      }
    });

    const currentDayStats = {
      totalTokens: currentDayUsage.reduce((sum, u) => sum + u.totalTokens, 0),
      totalRequests: currentDayUsage.length,
      totalCost: currentDayUsage.reduce((sum, u) => sum + u.cost, 0),
      byProvider: {} as Record<string, { tokens: number; cost: number; requests: number }>
    };

    // Group by provider for current day
    currentDayUsage.forEach(usage => {
      if (!currentDayStats.byProvider[usage.provider]) {
        currentDayStats.byProvider[usage.provider] = {
          tokens: 0,
          cost: 0,
          requests: 0
        };
      }
      currentDayStats.byProvider[usage.provider].tokens += usage.totalTokens;
      currentDayStats.byProvider[usage.provider].cost += usage.cost;
      currentDayStats.byProvider[usage.provider].requests++;
    });

    // Get historical trends (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const historicalUsage = await prisma.usage.findMany({
      where: {
        userId: user.id,
        timestamp: {
          gte: thirtyDaysAgo
        }
      },
      orderBy: {
        timestamp: 'asc'
      }
    });

    // Group by day for trend data
    const trendData: Record<string, { date: string; tokens: number; cost: number; requests: number }> = {};

    historicalUsage.forEach(usage => {
      const date = usage.timestamp.toISOString().split('T')[0];
      if (!trendData[date]) {
        trendData[date] = {
          date,
          tokens: 0,
          cost: 0,
          requests: 0
        };
      }
      trendData[date].tokens += usage.totalTokens;
      trendData[date].cost += usage.cost;
      trendData[date].requests++;
    });

    const dataPoints = Object.values(trendData).map(point => ({
      ...point,
      cost: parseFloat(point.cost.toFixed(6))
    }));

    // Calculate cost analysis
    const totalSpend = historicalUsage.reduce((sum, u) => sum + u.cost, 0);
    const daysWithData = Object.keys(trendData).length;
    const avgDailyCost = daysWithData > 0 ? totalSpend / daysWithData : 0;
    const projectedMonthly = avgDailyCost * 30;

    // Identify savings opportunities
    const savingsOpportunities: Array<{ type: string; model: string; avgCost: number; suggestion: string }> = [];

    // Check for expensive models
    const modelCosts: Record<string, { count: number; totalCost: number }> = {};
    historicalUsage.forEach(usage => {
      if (!modelCosts[usage.model]) {
        modelCosts[usage.model] = { count: 0, totalCost: 0 };
      }
      modelCosts[usage.model].count++;
      modelCosts[usage.model].totalCost += usage.cost;
    });

    // Find models with high cost per request
    Object.entries(modelCosts).forEach(([model, stats]) => {
      const avgCostPerRequest = stats.totalCost / stats.count;
      if (avgCostPerRequest > 0.01) { // If average cost > $0.01 per request
        savingsOpportunities.push({
          type: 'expensive_model',
          model,
          avgCost: parseFloat(avgCostPerRequest.toFixed(6)),
          suggestion: `Consider using a cheaper alternative for ${model}`
        });
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        unified: {
          currentDayUsage: {
            totalTokens: currentDayStats.totalTokens,
            totalRequests: currentDayStats.totalRequests,
            totalCost: parseFloat(currentDayStats.totalCost.toFixed(6)),
            byProvider: Object.fromEntries(
              Object.entries(currentDayStats.byProvider).map(([key, val]) => [
                key,
                { ...val, cost: parseFloat(val.cost.toFixed(6)) }
              ])
            )
          },
          historicalTrends: {
            period: 'month',
            dataPoints
          },
          costAnalysis: {
            totalSpend: parseFloat(totalSpend.toFixed(2)),
            projectedMonthly: parseFloat(projectedMonthly.toFixed(2)),
            savingsOpportunities
          }
        },
        freshness: {
          lastUpdated: new Date().toISOString(),
          dataPoints: dataPoints.length
        }
      }
    });
  } catch (error) {
    console.error('Error fetching analytics summary:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics summary' },
      { status: 500 }
    );
  }
}
