import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';
import { subDays, startOfDay, endOfDay, format, differenceInDays } from 'date-fns';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

/**
 * GET /api/product-owner/metrics
 * Core product metrics for product owner dashboard
 *
 * Returns:
 * - Active users (MAU, DAU, WAU)
 * - Activation rate
 * - Retention curves
 * - Stickiness metrics
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify user is super admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { isSuperAdmin: true },
    });

    if (!user?.isSuperAdmin) {
      return NextResponse.json(
        { error: 'Only super admins can access product metrics' },
        { status: 403 }
      );
    }

    const now = new Date();
    const today = startOfDay(now);
    const yesterday = subDays(today, 1);
    const sevenDaysAgo = subDays(today, 7);
    const thirtyDaysAgo = subDays(today, 30);

    // Run all metric calculations in parallel
    const [
      activeUsersMetrics,
      activationMetrics,
      retentionMetrics,
      stickinessMetrics,
      growthMetrics
    ] = await Promise.all([
      calculateActiveUsers(today, yesterday, sevenDaysAgo, thirtyDaysAgo),
      calculateActivation(thirtyDaysAgo),
      calculateRetention(),
      calculateStickiness(today, thirtyDaysAgo),
      calculateGrowth(thirtyDaysAgo)
    ]);

    return NextResponse.json({
      success: true,
      metrics: {
        activeUsers: activeUsersMetrics,
        activation: activationMetrics,
        retention: retentionMetrics,
        stickiness: stickinessMetrics,
        growth: growthMetrics
      },
      timestamp: now.toISOString()
    });

  } catch (error) {
    console.error('Error fetching product metrics:', error);
    return NextResponse.json(
      { error: `Failed to fetch product metrics: ${error instanceof Error ? error.message : String(error)}` },
      { status: 500 }
    );
  }
}

/**
 * Calculate active users (MAU, DAU, WAU)
 */
async function calculateActiveUsers(
  today: Date,
  yesterday: Date,
  sevenDaysAgo: Date,
  thirtyDaysAgo: Date
) {
  // DAU - users with activity today
  const dauUsers = await prisma.usageLog.groupBy({
    by: ['userId'],
    where: {
      timestamp: { gte: today, lte: endOfDay(today) }
    }
  });

  // Yesterday's DAU for comparison
  const yesterdayDauUsers = await prisma.usageLog.groupBy({
    by: ['userId'],
    where: {
      timestamp: { gte: yesterday, lte: endOfDay(yesterday) }
    }
  });

  // WAU - users with activity in last 7 days
  const wauUsers = await prisma.usageLog.groupBy({
    by: ['userId'],
    where: {
      timestamp: { gte: sevenDaysAgo }
    }
  });

  // MAU - users with activity in last 30 days
  const mauUsers = await prisma.usageLog.groupBy({
    by: ['userId'],
    where: {
      timestamp: { gte: thirtyDaysAgo }
    }
  });

  const dau = dauUsers.length;
  const yesterdayDau = yesterdayDauUsers.length;
  const wau = wauUsers.length;
  const mau = mauUsers.length;

  return {
    dau: {
      count: dau,
      change: yesterdayDau > 0 ? ((dau - yesterdayDau) / yesterdayDau) * 100 : 0,
      trend: dau > yesterdayDau ? 'up' : dau < yesterdayDau ? 'down' : 'stable'
    },
    wau: {
      count: wau,
      percentage: mau > 0 ? (wau / mau) * 100 : 0
    },
    mau: {
      count: mau,
      trend: 'stable' // Would need historical data to calculate
    }
  };
}

/**
 * Calculate activation rate
 * Activated = user who has added at least one API key AND made at least one API call
 */
async function calculateActivation(thirtyDaysAgo: Date) {
  // Total users signed up in last 30 days
  const newUsers = await prisma.user.count({
    where: {
      createdAt: { gte: thirtyDaysAgo }
    }
  });

  // Activated users = have API key + usage logs
  const activatedUsers = await prisma.user.count({
    where: {
      createdAt: { gte: thirtyDaysAgo },
      AND: [
        { apiKeys: { some: {} } },
        { usageLogs: { some: {} } }
      ]
    }
  });

  const activationRate = newUsers > 0 ? (activatedUsers / newUsers) * 100 : 0;

  // Time to activation (average)
  const usersWithFirstActivity = await prisma.$queryRaw<Array<{
    userId: string;
    createdAt: Date;
    firstActivity: Date;
  }>>`
    SELECT
      u.id as "userId",
      u."createdAt",
      MIN(ul."timestamp") as "firstActivity"
    FROM "User" u
    INNER JOIN "UsageLog" ul ON u.id = ul."userId"
    WHERE u."createdAt" >= ${thirtyDaysAgo}
    GROUP BY u.id, u."createdAt"
  `;

  const avgTimeToActivation = usersWithFirstActivity.length > 0
    ? usersWithFirstActivity.reduce((sum, user) => {
      return sum + differenceInDays(new Date(user.firstActivity), new Date(user.createdAt));
    }, 0) / usersWithFirstActivity.length
    : 0;

  return {
    newUsers,
    activatedUsers,
    activationRate,
    avgTimeToActivation: Math.round(avgTimeToActivation * 10) / 10, // Round to 1 decimal
    benchmark: {
      target: 40, // Industry standard: 40% activation rate
      status: activationRate >= 40 ? 'good' : activationRate >= 25 ? 'fair' : 'poor'
    }
  };
}

/**
 * Calculate retention curves (Day 1, Day 7, Day 30)
 */
async function calculateRetention() {
  const now = new Date();
  const thirtyDaysAgo = subDays(now, 30);

  // Get cohorts of users who signed up 1, 7, and 30 days ago
  const day1Cohort = await getUserCohort(subDays(now, 1));
  const day7Cohort = await getUserCohort(subDays(now, 7));
  const day30Cohort = await getUserCohort(subDays(now, 30));

  // Calculate retention for each cohort
  const day1Retention = await calculateCohortRetention(day1Cohort, 1);
  const day7Retention = await calculateCohortRetention(day7Cohort, 7);
  const day30Retention = await calculateCohortRetention(day30Cohort, 30);

  return {
    day1: {
      cohortSize: day1Cohort.length,
      retained: day1Retention,
      rate: day1Cohort.length > 0 ? (day1Retention / day1Cohort.length) * 100 : 0,
      benchmark: { target: 60, status: day1Retention / day1Cohort.length >= 0.6 ? 'good' : 'poor' }
    },
    day7: {
      cohortSize: day7Cohort.length,
      retained: day7Retention,
      rate: day7Cohort.length > 0 ? (day7Retention / day7Cohort.length) * 100 : 0,
      benchmark: { target: 30, status: day7Retention / day7Cohort.length >= 0.3 ? 'good' : 'poor' }
    },
    day30: {
      cohortSize: day30Cohort.length,
      retained: day30Retention,
      rate: day30Cohort.length > 0 ? (day30Retention / day30Cohort.length) * 100 : 0,
      benchmark: { target: 15, status: day30Retention / day30Cohort.length >= 0.15 ? 'good' : 'poor' }
    }
  };
}

async function getUserCohort(signupDate: Date) {
  const startDate = startOfDay(signupDate);
  const endDate = endOfDay(signupDate);

  return await prisma.user.findMany({
    where: {
      createdAt: { gte: startDate, lte: endDate }
    },
    select: { id: true, createdAt: true }
  });
}

async function calculateCohortRetention(cohort: Array<{ id: string }>, daysAgo: number) {
  if (cohort.length === 0) return 0;

  const today = startOfDay(new Date());
  const userIds = cohort.map(u => u.id);

  // Count how many users from cohort had activity today
  const activeLogs = await prisma.usageLog.groupBy({
    by: ['userId'],
    where: {
      userId: { in: userIds },
      timestamp: { gte: today }
    }
  });

  return activeLogs.length;
}

/**
 * Calculate stickiness (DAU/MAU ratio)
 * Good products: >20%
 * Great products: >50%
 */
async function calculateStickiness(today: Date, thirtyDaysAgo: Date) {
  const dauUsers = await prisma.usageLog.groupBy({
    by: ['userId'],
    where: {
      timestamp: { gte: today }
    }
  });

  const mauUsers = await prisma.usageLog.groupBy({
    by: ['userId'],
    where: {
      timestamp: { gte: thirtyDaysAgo }
    }
  });

  const dau = dauUsers.length;
  const mau = mauUsers.length;
  const stickinessRatio = mau > 0 ? (dau / mau) * 100 : 0;

  return {
    dau,
    mau,
    ratio: Math.round(stickinessRatio * 10) / 10,
    status: stickinessRatio >= 50 ? 'excellent' : stickinessRatio >= 20 ? 'good' : 'poor',
    benchmark: {
      good: 20,
      excellent: 50
    }
  };
}

/**
 * Calculate growth metrics
 */
async function calculateGrowth(thirtyDaysAgo: Date) {
  const sixtyDaysAgo = subDays(thirtyDaysAgo, 30);

  // New users this month vs last month
  const thisMonthUsers = await prisma.user.count({
    where: { createdAt: { gte: thirtyDaysAgo } }
  });

  const lastMonthUsers = await prisma.user.count({
    where: {
      createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo }
    }
  });

  const growthRate = lastMonthUsers > 0
    ? ((thisMonthUsers - lastMonthUsers) / lastMonthUsers) * 100
    : 0;

  // Total users
  const totalUsers = await prisma.user.count();

  // Growth by subscription tier
  const growthByTier = await prisma.organization.groupBy({
    by: ['subscription'],
    where: {
      createdAt: { gte: thirtyDaysAgo }
    },
    _count: true
  });

  return {
    totalUsers,
    newUsersThisMonth: thisMonthUsers,
    newUsersLastMonth: lastMonthUsers,
    growthRate: Math.round(growthRate * 10) / 10,
    trend: growthRate > 0 ? 'growing' : growthRate < 0 ? 'declining' : 'flat',
    byTier: growthByTier.map(tier => ({
      tier: tier.subscription,
      count: tier._count
    }))
  };
}
