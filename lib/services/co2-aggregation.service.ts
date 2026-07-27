import { PrismaClient } from '@prisma/client';
import { Co2Stats, Co2LeaderboardEntry, Co2Report, Co2Trend } from '@/lib/types/co2.types';
import { co2CalculationService } from './co2-calculation.service';

const prisma = new PrismaClient();

export class Co2AggregationService {
  private static instance: Co2AggregationService;

  private constructor() {}

  public static getInstance(): Co2AggregationService {
    if (!Co2AggregationService.instance) {
      Co2AggregationService.instance = new Co2AggregationService();
    }
    return Co2AggregationService.instance;
  }

  /**
   * Aggregate CO2 emissions for a user
   */
  async aggregateUserCo2(
    userId: string,
    period: 'daily' | 'weekly' | 'monthly' | 'yearly' = 'monthly'
  ): Promise<Co2Stats> {
    const { startDate, endDate } = this.getPeriodDates(period);

    // Get all usage logs for the user in the period
    const usageLogs = await prisma.usageLog.findMany({
      where: {
        userId,
        timestamp: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        co2EmissionsGrams: true,
        co2SavedGrams: true,
        energyConsumptionKwh: true,
        totalTokens: true,
        provider: true,
      },
    });

    // Aggregate the data
    const stats = this.calculateStats(usageLogs, period, startDate, endDate);

    // Store in analytics table for faster future queries
    await this.updateAnalyticsRecord('user', userId, period, startDate, stats);

    return stats;
  }

  /**
   * Aggregate CO2 emissions for an organization
   */
  async aggregateOrgCo2(
    organizationId: string,
    period: 'daily' | 'weekly' | 'monthly' | 'yearly' = 'monthly'
  ): Promise<Co2Stats> {
    const { startDate, endDate } = this.getPeriodDates(period);

    // Get all usage logs for the organization in the period
    const usageLogs = await prisma.usageLog.findMany({
      where: {
        organizationId,
        timestamp: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        co2EmissionsGrams: true,
        co2SavedGrams: true,
        energyConsumptionKwh: true,
        totalTokens: true,
        provider: true,
      },
    });

    // Aggregate the data
    const stats = this.calculateStats(usageLogs, period, startDate, endDate);

    // Store in analytics table
    await this.updateAnalyticsRecord('organization', organizationId, period, startDate, stats);

    return stats;
  }

  /**
   * Aggregate CO2 emissions for a thread
   */
  async aggregateThreadCo2(threadId: string): Promise<Co2Stats> {
    // Get all messages in the thread
    const messages = await prisma.message.findMany({
      where: {
        threadId,
      },
    });

    // Calculate CO2 for each message if not already done
    const usageLogs = [];
    for (const message of messages) {
      if (message.totalTokens && message.provider) {
        // Check if we have CO2 data in UsageLog
        const usageLog = await prisma.usageLog.findFirst({
          where: {
            chatMessage: {
              id: message.id,
            },
          },
        });

        if (usageLog) {
          usageLogs.push({
            co2EmissionsGrams: usageLog.co2EmissionsGrams || 0,
            co2SavedGrams: usageLog.co2SavedGrams || 0,
            energyConsumptionKwh: usageLog.energyConsumptionKwh || 0,
            totalTokens: usageLog.totalTokens,
            provider: usageLog.provider,
          });
        }
      }
    }

    // Get thread date range
    const firstMessage = messages[0];
    const lastMessage = messages[messages.length - 1];
    const startDate = firstMessage?.createdAt || new Date();
    const endDate = lastMessage?.createdAt || new Date();

    const stats = this.calculateStats(usageLogs, 'daily', startDate, endDate);

    // Store in analytics table
    await this.updateAnalyticsRecord('thread', threadId, 'daily', startDate, stats);

    return stats;
  }

  /**
   * Get CO2 leaderboard for an organization
   */
  async getCo2Leaderboard(
    organizationId: string,
    limit: number = 10,
    period: 'weekly' | 'monthly' = 'monthly'
  ): Promise<Co2LeaderboardEntry[]> {
    const { startDate, endDate } = this.getPeriodDates(period);

    // Get aggregated data for all users in the organization
    const userStats = await prisma.usageLog.groupBy({
      by: ['userId'],
      where: {
        organizationId,
        timestamp: {
          gte: startDate,
          lte: endDate,
        },
      },
      _sum: {
        co2EmissionsGrams: true,
      },
      _count: {
        _all: true,
      },
    });

    // Sort by lowest emissions
    const sortedStats = userStats.sort((a, b) =>
      (a._sum.co2EmissionsGrams || 0) - (b._sum.co2EmissionsGrams || 0)
    );

    // Get user details and calculate trends
    const leaderboard: Co2LeaderboardEntry[] = [];

    for (let i = 0; i < Math.min(limit, sortedStats.length); i++) {
      const stat = sortedStats[i];
      const user = await prisma.user.findUnique({
        where: { id: stat.userId },
        select: { id: true, name: true, image: true },
      });

      if (user) {
        // Calculate trend vs previous period
        const { startDate: prevStart, endDate: prevEnd } = this.getPreviousPeriodDates(period);
        const prevStats = await prisma.usageLog.aggregate({
          where: {
            userId: stat.userId,
            organizationId,
            timestamp: {
              gte: prevStart,
              lte: prevEnd,
            },
          },
          _sum: {
            co2EmissionsGrams: true,
          },
        });

        const currentCo2 = stat._sum.co2EmissionsGrams || 0;
        const prevCo2 = prevStats._sum.co2EmissionsGrams || 0;
        const changePercent = prevCo2 > 0 ? ((currentCo2 - prevCo2) / prevCo2) * 100 : 0;

        leaderboard.push({
          rank: i + 1,
          userId: user.id,
          userName: user.name || 'Unknown User',
          userImage: user.image ?? undefined,
          totalCo2Grams: currentCo2,
          queryCount: stat._count._all,
          avgCo2PerQuery: currentCo2 / stat._count._all,
          trend: changePercent < -5 ? 'down' : changePercent > 5 ? 'up' : 'stable',
          changePercent,
        });
      }
    }

    return leaderboard;
  }

  /**
   * Get CO2 trends over time
   */
  async getCo2Trends(
    entityType: 'user' | 'organization',
    entityId: string,
    period: 'daily' | 'weekly' | 'monthly' = 'daily',
    limit: number = 30
  ): Promise<Co2Trend[]> {
    const analytics = await prisma.co2Analytics.findMany({
      where: {
        entityType,
        entityId,
        period,
      },
      orderBy: {
        date: 'desc',
      },
      take: limit,
    });

    return analytics.map(record => ({
      date: record.date,
      co2Grams: record.totalCo2Grams,
      energyKwh: record.totalEnergyKwh,
      queryCount: record.queryCount,
      tokenCount: record.tokenCount,
    })).reverse();
  }

  /**
   * Generate CO2 report
   */
  async generateCo2Report(
    entityType: 'user' | 'organization',
    entityId: string,
    startDate: Date,
    endDate: Date
  ): Promise<Co2Report> {
    const whereClause = entityType === 'user'
      ? { userId: entityId }
      : { organizationId: entityId };

    // Get all usage logs in the period
    const usageLogs = await prisma.usageLog.findMany({
      where: {
        ...whereClause,
        timestamp: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    // Calculate totals
    const totalCo2 = usageLogs.reduce((sum, log) => sum + (log.co2EmissionsGrams || 0), 0);
    const totalEnergy = usageLogs.reduce((sum, log) => sum + (log.energyConsumptionKwh || 0), 0);
    const totalSaved = usageLogs.reduce((sum, log) => sum + (log.co2SavedGrams || 0), 0);
    const totalTokens = usageLogs.reduce((sum, log) => sum + log.totalTokens, 0);

    // Calculate renewable energy
    const renewableEnergy = usageLogs.reduce((sum, log) =>
      sum + ((log.energyConsumptionKwh || 0) * (log.renewableEnergy || 0) / 100), 0
    );

    // Provider breakdown
    const providerMap = new Map<string, { co2: number; count: number }>();
    const modelMap = new Map<string, { co2: number; count: number; provider: string }>();

    for (const log of usageLogs) {
      // Provider stats
      const providerStats = providerMap.get(log.provider) || { co2: 0, count: 0 };
      providerStats.co2 += log.co2EmissionsGrams || 0;
      providerStats.count += 1;
      providerMap.set(log.provider, providerStats);

      // Model stats
      const modelKey = `${log.provider}:${log.model}`;
      const modelStats = modelMap.get(modelKey) || { co2: 0, count: 0, provider: log.provider };
      modelStats.co2 += log.co2EmissionsGrams || 0;
      modelStats.count += 1;
      modelMap.set(modelKey, modelStats);
    }

    // Convert maps to arrays
    const providerBreakdown = Array.from(providerMap.entries()).map(([provider, stats]) => ({
      provider,
      co2Grams: stats.co2,
      percentage: (stats.co2 / totalCo2) * 100,
      queryCount: stats.count,
    }));

    const modelBreakdown = Array.from(modelMap.entries()).map(([modelKey, stats]) => {
      const [provider, model] = modelKey.split(':');
      return {
        provider,
        model,
        co2Grams: stats.co2,
        percentage: (stats.co2 / totalCo2) * 100,
        queryCount: stats.count,
      };
    }).sort((a, b) => b.co2Grams - a.co2Grams).slice(0, 10); // Top 10 models

    // Calculate equivalents
    const equivalents = {
      treesPlanted: co2CalculationService.getYearlyTreeOffset(totalCo2),
      kmDriving: totalCo2 / 120,
      phoneCharges: totalCo2 / 8,
      homePowerDays: totalEnergy / 30, // Average home uses 30kWh/day
    };

    // Generate recommendations
    const recommendations = this.generateRecommendations(
      providerBreakdown,
      modelBreakdown,
      totalCo2,
      usageLogs.length
    );

    // Compare with previous period
    const periodLength = endDate.getTime() - startDate.getTime();
    const prevStartDate = new Date(startDate.getTime() - periodLength);
    const prevEndDate = new Date(startDate.getTime());

    const prevLogs = await prisma.usageLog.findMany({
      where: {
        ...whereClause,
        timestamp: {
          gte: prevStartDate,
          lte: prevEndDate,
        },
      },
    });

    const prevTotalCo2 = prevLogs.reduce((sum, log) => sum + (log.co2EmissionsGrams || 0), 0);
    const co2Change = totalCo2 - prevTotalCo2;
    const percentChange = prevTotalCo2 > 0 ? (co2Change / prevTotalCo2) * 100 : 0;

    return {
      id: `${entityType}-${entityId}-${startDate.toISOString()}`,
      period: { start: startDate, end: endDate },
      ...(entityType === 'user' ? { userId: entityId } : { organizationId: entityId }),
      totalQueries: usageLogs.length,
      totalTokens,
      totalCo2Grams: totalCo2,
      co2SavedGrams: totalSaved,
      avgCo2PerQuery: totalCo2 / usageLogs.length,
      totalEnergyKwh: totalEnergy,
      renewableEnergyKwh: renewableEnergy,
      renewablePercent: totalEnergy > 0 ? (renewableEnergy / totalEnergy) * 100 : 0,
      equivalents,
      providerBreakdown,
      modelBreakdown,
      recommendations,
      vsLastPeriod: {
        co2Change,
        percentChange,
        trend: co2Change < 0 ? 'better' : co2Change > 0 ? 'worse' : 'stable',
      },
    };
  }

  /**
   * Run daily aggregation (for cron job)
   */
  async runDailyAggregation(): Promise<void> {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get all users and organizations with activity yesterday
    const activeUsers = await prisma.usageLog.findMany({
      where: {
        timestamp: {
          gte: yesterday,
          lt: today,
        },
      },
      select: {
        userId: true,
        organizationId: true,
      },
      distinct: ['userId', 'organizationId'],
    });

    // Aggregate for each active user
    for (const { userId } of activeUsers) {
      await this.aggregateUserCo2(userId, 'daily');
    }

    // Aggregate for each active organization
    const orgIds = Array.from(new Set(activeUsers.map(u => u.organizationId)));
    for (const orgId of orgIds) {
      await this.aggregateOrgCo2(orgId, 'daily');
    }

    console.log(`✅ Daily CO2 aggregation completed for ${activeUsers.length} users and ${orgIds.length} organizations`);
  }

  // Helper methods

  private getPeriodDates(period: 'daily' | 'weekly' | 'monthly' | 'yearly') {
    const endDate = new Date();
    const startDate = new Date();

    switch (period) {
      case 'daily':
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'weekly':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case 'monthly':
        startDate.setMonth(endDate.getMonth() - 1);
        break;
      case 'yearly':
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
    }

    return { startDate, endDate };
  }

  private getPreviousPeriodDates(period: 'weekly' | 'monthly') {
    const { startDate, endDate } = this.getPeriodDates(period);
    const periodLength = endDate.getTime() - startDate.getTime();

    return {
      startDate: new Date(startDate.getTime() - periodLength),
      endDate: new Date(startDate.getTime()),
    };
  }

  private calculateStats(
    usageLogs: any[],
    period: string,
    startDate: Date,
    endDate: Date
  ): Co2Stats {
    const totalCo2 = usageLogs.reduce((sum, log) => sum + (log.co2EmissionsGrams || 0), 0);
    const totalEnergy = usageLogs.reduce((sum, log) => sum + (log.energyConsumptionKwh || 0), 0);
    const totalSaved = usageLogs.reduce((sum, log) => sum + (log.co2SavedGrams || 0), 0);
    const totalTokens = usageLogs.reduce((sum, log) => sum + (log.totalTokens || 0), 0);

    // Provider breakdown
    const providerBreakdown: Record<string, number> = {};
    for (const log of usageLogs) {
      providerBreakdown[log.provider] = (providerBreakdown[log.provider] || 0) + (log.co2EmissionsGrams || 0);
    }

    // Calculate equivalents
    const equivalents = co2CalculationService.convertToEquivalents(totalCo2);

    return {
      totalCo2Grams: totalCo2,
      totalEnergyKwh: totalEnergy,
      co2SavedGrams: totalSaved,
      queryCount: usageLogs.length,
      tokenCount: totalTokens,
      period: period as any,
      startDate,
      endDate,
      providerBreakdown,
      equivalents,
    };
  }

  private async updateAnalyticsRecord(
    entityType: string,
    entityId: string,
    period: string,
    date: Date,
    stats: Co2Stats
  ) {
    await prisma.co2Analytics.upsert({
      where: {
        entityType_entityId_period_date: {
          entityType,
          entityId,
          period,
          date,
        },
      },
      update: {
        totalCo2Grams: stats.totalCo2Grams,
        totalEnergyKwh: stats.totalEnergyKwh,
        co2SavedGrams: stats.co2SavedGrams,
        queryCount: stats.queryCount,
        tokenCount: stats.tokenCount,
        providerBreakdown: stats.providerBreakdown,
        equivalentTrees: stats.equivalents.trees,
        equivalentKmDriving: stats.equivalents.kmDriving,
        equivalentPhoneCharges: stats.equivalents.phoneCharges,
      },
      create: {
        entityType,
        entityId,
        period,
        date,
        totalCo2Grams: stats.totalCo2Grams,
        totalEnergyKwh: stats.totalEnergyKwh,
        co2SavedGrams: stats.co2SavedGrams,
        queryCount: stats.queryCount,
        tokenCount: stats.tokenCount,
        providerBreakdown: stats.providerBreakdown,
        equivalentTrees: stats.equivalents.trees,
        equivalentKmDriving: stats.equivalents.kmDriving,
        equivalentPhoneCharges: stats.equivalents.phoneCharges,
      },
    });
  }

  private generateRecommendations(
    providerBreakdown: any[],
    modelBreakdown: any[],
    totalCo2: number,
    queryCount: number
  ): string[] {
    const recommendations: string[] = [];

    // Find highest CO2 provider
    const highestProvider = providerBreakdown.sort((a, b) => b.co2Grams - a.co2Grams)[0];
    if (highestProvider && highestProvider.percentage > 50) {
      recommendations.push(
        `Consider diversifying from ${highestProvider.provider} which accounts for ${highestProvider.percentage.toFixed(1)}% of your emissions`
      );
    }

    // Check if using efficient models
    const avgCo2PerQuery = totalCo2 / queryCount;
    if (avgCo2PerQuery > 50) {
      recommendations.push(
        'Your average CO2 per query is high. Consider using more efficient models like Claude Haiku or Gemini Flash for simpler tasks'
      );
    }

    // Suggest eco-friendly alternatives
    const hasGPT4 = modelBreakdown.some(m => m.model === 'gpt-4');
    if (hasGPT4) {
      recommendations.push(
        'Switch from GPT-4 to GPT-4o-mini for up to 60% CO2 reduction on suitable tasks'
      );
    }

    // Renewable energy recommendation
    const lowRenewableProviders = ['openai', 'xai', 'cohere'];
    const usesLowRenewable = providerBreakdown.some(p =>
      lowRenewableProviders.includes(p.provider) && p.percentage > 30
    );
    if (usesLowRenewable) {
      recommendations.push(
        'Consider providers with higher renewable energy usage like Google Gemini (100% renewable) or Anthropic Claude (85% renewable)'
      );
    }

    // Add positive feedback if doing well
    if (avgCo2PerQuery < 20) {
      recommendations.push(
        '🌱 Great job! Your CO2 emissions are below average. Keep using efficient models!'
      );
    }

    return recommendations;
  }
}

// Export singleton instance
export const co2AggregationService = Co2AggregationService.getInstance();