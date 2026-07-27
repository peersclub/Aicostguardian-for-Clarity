import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';
import { subDays, differenceInMinutes, differenceInHours, differenceInDays } from 'date-fns';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

/**
 * GET /api/product-owner/user-journey
 * Track user journey analytics and drop-off points
 *
 * Returns:
 * - Time to value metrics
 * - Onboarding completion rates
 * - User journey paths
 * - Drop-off analysis
 * - Activation milestones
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
        { error: 'Only super admins can access user journey analytics' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '30'; // days
    const startDate = subDays(new Date(), parseInt(period));

    // Run all calculations in parallel
    const [
      timeToValue,
      onboardingCompletion,
      userPaths,
      dropoffAnalysis,
      milestones
    ] = await Promise.all([
      calculateTimeToValue(startDate),
      calculateOnboardingCompletion(startDate),
      calculateUserPaths(startDate),
      calculateDropoffPoints(),
      calculateActivationMilestones(startDate)
    ]);

    return NextResponse.json({
      success: true,
      period: parseInt(period),
      journey: {
        timeToValue,
        onboarding: onboardingCompletion,
        paths: userPaths,
        dropoffs: dropoffAnalysis,
        milestones
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error fetching user journey analytics:', error);
    return NextResponse.json(
      { error: `Failed to fetch user journey analytics: ${error instanceof Error ? error.message : String(error)}` },
      { status: 500 }
    );
  }
}

/**
 * Calculate Time to Value metrics
 * - Time to first API key added
 * - Time to first API call
 * - Time to 10th API call (engagement threshold)
 */
async function calculateTimeToValue(startDate: Date) {
  // Get users who signed up in the period
  const newUsers = await prisma.user.findMany({
    where: {
      createdAt: { gte: startDate }
    },
    select: {
      id: true,
      createdAt: true
    }
  });

  if (newUsers.length === 0) {
    return {
      avgTimeToApiKey: 0,
      avgTimeToFirstCall: 0,
      avgTimeToEngagement: 0,
      distribution: {
        immediate: 0,
        sameDay: 0,
        within3Days: 0,
        within7Days: 0,
        moreThan7Days: 0,
        never: 0
      }
    };
  }

  // Time to first API key
  const apiKeyTimes = await prisma.$queryRaw<Array<{
    userId: string;
    createdAt: Date;
    firstApiKey: Date | null;
  }>>`
    SELECT
      u.id as "userId",
      u."createdAt",
      MIN(ak."createdAt") as "firstApiKey"
    FROM "User" u
    LEFT JOIN "ApiKey" ak ON u.id = ak."userId"
    WHERE u."createdAt" >= ${startDate}
    GROUP BY u.id, u."createdAt"
  `;

  // Time to first API call
  const firstCallTimes = await prisma.$queryRaw<Array<{
    userId: string;
    createdAt: Date;
    firstCall: Date | null;
  }>>`
    SELECT
      u.id as "userId",
      u."createdAt",
      MIN(ul."timestamp") as "firstCall"
    FROM "User" u
    LEFT JOIN "UsageLog" ul ON u.id = ul."userId"
    WHERE u."createdAt" >= ${startDate}
    GROUP BY u.id, u."createdAt"
  `;

  // Time to 10th API call (engagement)
  const engagementTimes = await prisma.$queryRaw<Array<{
    userId: string;
    createdAt: Date;
    tenthCall: Date | null;
  }>>`
    SELECT
      u.id as "userId",
      u."createdAt",
      ul."timestamp" as "tenthCall"
    FROM "User" u
    LEFT JOIN LATERAL (
      SELECT "timestamp"
      FROM "UsageLog"
      WHERE "userId" = u.id
      ORDER BY "timestamp"
      LIMIT 1 OFFSET 9
    ) ul ON true
    WHERE u."createdAt" >= ${startDate}
  `;

  // Calculate averages
  const validApiKeyTimes = apiKeyTimes.filter(t => t.firstApiKey);
  const avgTimeToApiKey = validApiKeyTimes.length > 0
    ? validApiKeyTimes.reduce((sum, t) => {
      return sum + differenceInHours(new Date(t.firstApiKey!), new Date(t.createdAt));
    }, 0) / validApiKeyTimes.length
    : 0;

  const validFirstCallTimes = firstCallTimes.filter(t => t.firstCall);
  const avgTimeToFirstCall = validFirstCallTimes.length > 0
    ? validFirstCallTimes.reduce((sum, t) => {
      return sum + differenceInHours(new Date(t.firstCall!), new Date(t.createdAt));
    }, 0) / validFirstCallTimes.length
    : 0;

  const validEngagementTimes = engagementTimes.filter(t => t.tenthCall);
  const avgTimeToEngagement = validEngagementTimes.length > 0
    ? validEngagementTimes.reduce((sum, t) => {
      return sum + differenceInDays(new Date(t.tenthCall!), new Date(t.createdAt));
    }, 0) / validEngagementTimes.length
    : 0;

  // Distribution analysis (for first call)
  const distribution = firstCallTimes.reduce((acc, t) => {
    if (!t.firstCall) {
      acc.never++;
    } else {
      const minutes = differenceInMinutes(new Date(t.firstCall), new Date(t.createdAt));
      if (minutes < 5) acc.immediate++;
      else if (minutes < 1440) acc.sameDay++; // 24 hours
      else if (minutes < 4320) acc.within3Days++; // 72 hours
      else if (minutes < 10080) acc.within7Days++; // 168 hours
      else acc.moreThan7Days++;
    }
    return acc;
  }, {
    immediate: 0,
    sameDay: 0,
    within3Days: 0,
    within7Days: 0,
    moreThan7Days: 0,
    never: 0
  });

  return {
    cohortSize: newUsers.length,
    avgTimeToApiKey: Math.round(avgTimeToApiKey * 10) / 10,
    avgTimeToFirstCall: Math.round(avgTimeToFirstCall * 10) / 10,
    avgTimeToEngagement: Math.round(avgTimeToEngagement * 10) / 10,
    distribution: {
      ...distribution,
      percentages: {
        immediate: Math.round((distribution.immediate / newUsers.length) * 1000) / 10,
        sameDay: Math.round((distribution.sameDay / newUsers.length) * 1000) / 10,
        within3Days: Math.round((distribution.within3Days / newUsers.length) * 1000) / 10,
        within7Days: Math.round((distribution.within7Days / newUsers.length) * 1000) / 10,
        moreThan7Days: Math.round((distribution.moreThan7Days / newUsers.length) * 1000) / 10,
        never: Math.round((distribution.never / newUsers.length) * 1000) / 10
      }
    },
    insights: {
      fastActivation: distribution.immediate + distribution.sameDay,
      slowActivation: distribution.within7Days + distribution.moreThan7Days,
      neverActivated: distribution.never
    }
  };
}

/**
 * Calculate onboarding completion rates
 * Steps: Signup → Email Verified → API Key Added → First Call → Team Invited
 */
async function calculateOnboardingCompletion(startDate: Date) {
  const totalUsers = await prisma.user.count({
    where: { createdAt: { gte: startDate } }
  });

  // Step 1: Email verified (all NextAuth users are verified)
  const emailVerified = totalUsers;

  // Step 2: API key added
  const apiKeyAdded = await prisma.user.count({
    where: {
      createdAt: { gte: startDate },
      apiKeys: { some: {} }
    }
  });

  // Step 3: First API call made
  const firstCallMade = await prisma.user.count({
    where: {
      createdAt: { gte: startDate },
      usageLogs: { some: {} }
    }
  });

  // Step 4: Team member invited (org has >1 user)
  const teamInvited = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(DISTINCT u.id) as count
    FROM "User" u
    INNER JOIN "Organization" o ON u."organizationId" = o.id
    WHERE u."createdAt" >= ${startDate}
    AND (
      SELECT COUNT(*) FROM "User" u2 WHERE u2."organizationId" = o.id
    ) > 1
  `;
  const teamInvitedCount = Number(teamInvited[0]?.count || BigInt(0));

  const steps = [
    {
      step: 1,
      name: 'Signup',
      users: totalUsers,
      percentage: 100,
      dropoff: 0
    },
    {
      step: 2,
      name: 'Email Verified',
      users: emailVerified,
      percentage: totalUsers > 0 ? (emailVerified / totalUsers) * 100 : 0,
      dropoff: totalUsers - emailVerified
    },
    {
      step: 3,
      name: 'API Key Added',
      users: apiKeyAdded,
      percentage: totalUsers > 0 ? (apiKeyAdded / totalUsers) * 100 : 0,
      dropoff: emailVerified - apiKeyAdded
    },
    {
      step: 4,
      name: 'First API Call',
      users: firstCallMade,
      percentage: totalUsers > 0 ? (firstCallMade / totalUsers) * 100 : 0,
      dropoff: apiKeyAdded - firstCallMade
    },
    {
      step: 5,
      name: 'Team Invited',
      users: teamInvitedCount,
      percentage: totalUsers > 0 ? (teamInvitedCount / totalUsers) * 100 : 0,
      dropoff: firstCallMade - teamInvitedCount
    }
  ];

  return {
    totalCohort: totalUsers,
    steps: steps.map(s => ({
      ...s,
      percentage: Math.round(s.percentage * 10) / 10
    })),
    completionRate: totalUsers > 0 ? Math.round((firstCallMade / totalUsers) * 1000) / 10 : 0,
    fullOnboarding: totalUsers > 0 ? Math.round((teamInvitedCount / totalUsers) * 1000) / 10 : 0
  };
}

/**
 * Calculate common user paths through the product
 */
async function calculateUserPaths(startDate: Date) {
  // Path 1: Direct activation (signup → immediate usage)
  const directActivation = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(*) as count
    FROM "User" u
    INNER JOIN "UsageLog" ul ON u.id = ul."userId"
    WHERE u."createdAt" >= ${startDate}
    AND ul."timestamp" <= u."createdAt" + INTERVAL '1 hour'
  `;

  // Path 2: Exploratory (signup → multiple providers)
  const exploratory = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(DISTINCT u.id) as count
    FROM "User" u
    WHERE u."createdAt" >= ${startDate}
    AND (
      SELECT COUNT(DISTINCT provider) FROM "UsageLog" WHERE "userId" = u.id
    ) >= 2
  `;

  // Path 3: Team-first (signup → invite team before heavy usage)
  const teamFirst = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(DISTINCT u.id) as count
    FROM "User" u
    INNER JOIN "Organization" o ON u."organizationId" = o.id
    WHERE u."createdAt" >= ${startDate}
    AND (
      SELECT COUNT(*) FROM "User" u2 WHERE u2."organizationId" = o.id
    ) > 1
    AND (
      SELECT COUNT(*) FROM "UsageLog" WHERE "userId" = u.id
    ) < 20
  `;

  // Path 4: Power user (signup → heavy usage quickly)
  const powerUser = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(DISTINCT u.id) as count
    FROM "User" u
    WHERE u."createdAt" >= ${startDate}
    AND (
      SELECT COUNT(*) FROM "UsageLog" WHERE "userId" = u.id
    ) >= 50
  `;

  const totalUsers = await prisma.user.count({
    where: { createdAt: { gte: startDate } }
  });

  const paths = [
    {
      path: 'Direct Activation',
      description: 'Users who make their first API call within 1 hour of signup',
      users: Number(directActivation[0]?.count || BigInt(0)),
      percentage: 0
    },
    {
      path: 'Exploratory',
      description: 'Users who try multiple AI providers',
      users: Number(exploratory[0]?.count || BigInt(0)),
      percentage: 0
    },
    {
      path: 'Team-First',
      description: 'Users who invite team members early',
      users: Number(teamFirst[0]?.count || BigInt(0)),
      percentage: 0
    },
    {
      path: 'Power User',
      description: 'Users who quickly reach 50+ API calls',
      users: Number(powerUser[0]?.count || BigInt(0)),
      percentage: 0
    }
  ];

  return paths.map(p => ({
    ...p,
    percentage: totalUsers > 0 ? Math.round((p.users / totalUsers) * 1000) / 10 : 0
  }));
}

/**
 * Identify major drop-off points in the user journey
 */
async function calculateDropoffPoints() {
  const totalUsers = await prisma.user.count();

  // Dropoff 1: Never added API key
  const noApiKey = await prisma.user.count({
    where: {
      apiKeys: { none: {} }
    }
  });

  // Dropoff 2: Added API key but never used
  const apiKeyNoUsage = await prisma.user.count({
    where: {
      AND: [
        { apiKeys: { some: {} } },
        { usageLogs: { none: {} } }
      ]
    }
  });

  // Dropoff 3: One-Time Users (exactly 1 API call)
  const oneTimeUsers = await prisma.$queryRaw<Array<{ userId: string }>>`
    SELECT "userId"
    FROM "UsageLog"
    GROUP BY "userId"
    HAVING COUNT(*) = 1
  `;
  const oneTimeUserCount = oneTimeUsers.length;

  // Dropoff 4: Stopped using (last activity >30 days ago)
  const thirtyDaysAgo = subDays(new Date(), 30);
  const dormantUsers = await prisma.user.count({
    where: {
      usageLogs: {
        some: {
          timestamp: { lt: thirtyDaysAgo }
        },
        none: {
          timestamp: { gte: thirtyDaysAgo }
        }
      }
    }
  });

  return [
    {
      dropoffPoint: 'Never Added API Key',
      users: noApiKey,
      percentage: totalUsers > 0 ? Math.round((noApiKey / totalUsers) * 1000) / 10 : 0,
      severity: 'critical',
      recommendation: 'Improve onboarding flow, add setup wizard'
    },
    {
      dropoffPoint: 'API Key Added But Never Used',
      users: apiKeyNoUsage,
      percentage: totalUsers > 0 ? Math.round((apiKeyNoUsage / totalUsers) * 1000) / 10 : 0,
      severity: 'high',
      recommendation: 'Add quick-start guide, example prompts'
    },
    {
      dropoffPoint: 'One-Time Users',
      users: oneTimeUsers.length,
      percentage: totalUsers > 0 ? Math.round((oneTimeUsers.length / totalUsers) * 1000) / 10 : 0,
      severity: 'medium',
      recommendation: 'Improve first-use experience, add value demonstration'
    },
    {
      dropoffPoint: 'Dormant (30+ days inactive)',
      users: dormantUsers,
      percentage: totalUsers > 0 ? Math.round((dormantUsers / totalUsers) * 1000) / 10 : 0,
      severity: 'medium',
      recommendation: 'Re-engagement campaign, feature updates'
    }
  ].sort((a, b) => b.percentage - a.percentage);
}

/**
 * Track activation milestones
 */
async function calculateActivationMilestones(startDate: Date) {
  const cohort = await prisma.user.count({
    where: { createdAt: { gte: startDate } }
  });

  const milestones = [
    {
      milestone: 'Added API Key',
      users: await prisma.user.count({
        where: {
          createdAt: { gte: startDate },
          apiKeys: { some: {} }
        }
      })
    },
    {
      milestone: 'First API Call',
      users: await prisma.user.count({
        where: {
          createdAt: { gte: startDate },
          usageLogs: { some: {} }
        }
      })
    },
    {
      milestone: '10+ API Calls',
      users: (await prisma.$queryRaw<Array<{ count: bigint }>>`
        SELECT COUNT(DISTINCT ul."userId") as count
        FROM "UsageLog" ul
        INNER JOIN "User" u ON ul."userId" = u.id
        WHERE u."createdAt" >= ${startDate}
        GROUP BY ul."userId"
        HAVING COUNT(*) >= 10
      `).length
    },
    {
      milestone: 'Created Thread',
      users: await prisma.$queryRaw<Array<{ count: bigint }>>`
        SELECT COUNT(DISTINCT t."userId") as count
        FROM "Thread" t
        INNER JOIN "User" u ON t."userId" = u.id
        WHERE u."createdAt" >= ${startDate}
      `.then(r => Number(r[0]?.count || BigInt(0)))
    },
    {
      milestone: 'Invited Team Member',
      users: await prisma.$queryRaw<Array<{ count: bigint }>>`
        SELECT COUNT(DISTINCT u.id) as count
        FROM "User" u
        INNER JOIN "Organization" o ON u."organizationId" = o.id
        WHERE u."createdAt" >= ${startDate}
        AND (SELECT COUNT(*) FROM "User" WHERE "organizationId" = o.id) > 1
      `.then(r => Number(r[0]?.count || BigInt(0)))
    }
  ];

  return milestones.map(m => ({
    ...m,
    percentage: cohort > 0 ? Math.round((m.users / cohort) * 1000) / 10 : 0
  }));
}
