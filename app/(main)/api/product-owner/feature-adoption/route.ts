import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';
import { subDays } from 'date-fns';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

/**
 * GET /api/product-owner/feature-adoption
 * Track feature adoption and usage patterns
 *
 * Returns:
 * - Feature usage matrix
 * - Provider distribution
 * - API endpoint popularity
 * - Feature combinations
 * - Adoption funnel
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
        { error: 'Only super admins can access feature adoption metrics' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '30'; // days
    const startDate = subDays(new Date(), parseInt(period));

    // Run all calculations in parallel
    const [
      providerAdoption,
      modelAdoption,
      featureUsage,
      apiEndpointStats,
      adoptionFunnel,
      featureCombinations
    ] = await Promise.all([
      calculateProviderAdoption(startDate),
      calculateModelAdoption(startDate),
      calculateFeatureUsage(startDate),
      calculateApiEndpointStats(startDate),
      calculateAdoptionFunnel(),
      calculateFeatureCombinations(startDate)
    ]);

    return NextResponse.json({
      success: true,
      period: parseInt(period),
      adoption: {
        providers: providerAdoption,
        models: modelAdoption,
        features: featureUsage,
        apiEndpoints: apiEndpointStats,
        funnel: adoptionFunnel,
        combinations: featureCombinations
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error fetching feature adoption metrics:', error);
    return NextResponse.json(
      { error: `Failed to fetch feature adoption metrics: ${error instanceof Error ? error.message : String(error)}` },
      { status: 500 }
    );
  }
}

/**
 * Calculate provider adoption (OpenAI, Anthropic, Google, etc.)
 */
async function calculateProviderAdoption(startDate: Date) {
  // Users who have configured each provider
  const providerSetup = await prisma.apiKey.groupBy({
    by: ['provider'],
    where: {
      isActive: true
    },
    _count: {
      userId: true
    }
  });

  // Actual usage by provider
  const providerUsage = await prisma.usageLog.groupBy({
    by: ['provider'],
    where: {
      timestamp: { gte: startDate }
    },
    _count: true,
    _sum: {
      cost: true,
      totalTokens: true
    }
  });

  // Combine setup and usage data
  const totalUsers = await prisma.user.count();

  const providers = ['openai', 'anthropic', 'google', 'xai', 'perplexity'];

  return providers.map(provider => {
    const setup = providerSetup.find(p => p.provider.toLowerCase() === provider);
    const usage = providerUsage.find(p => p.provider.toLowerCase() === provider);

    const usersWithKey = setup?._count?.userId || 0;
    const usersActuallyUsing = usage?._count || 0;
    const setupRate = totalUsers > 0 ? (usersWithKey / totalUsers) * 100 : 0;
    const activationRate = usersWithKey > 0 ? (usersActuallyUsing / usersWithKey) * 100 : 0;

    return {
      provider: provider.toUpperCase(),
      usersWithKey,
      usersActuallyUsing,
      setupRate: Math.round(setupRate * 10) / 10,
      activationRate: Math.round(activationRate * 10) / 10,
      totalCalls: usage?._count || 0,
      totalCost: usage?._sum?.cost || 0,
      totalTokens: usage?._sum?.totalTokens || 0
    };
  }).sort((a, b) => b.usersActuallyUsing - a.usersActuallyUsing);
}

/**
 * Calculate model adoption within each provider
 */
async function calculateModelAdoption(startDate: Date) {
  const modelUsage = await prisma.usageLog.groupBy({
    by: ['provider', 'model'],
    where: {
      timestamp: { gte: startDate }
    },
    _count: true,
    _sum: {
      cost: true,
      totalTokens: true
    }
  });

  // Count unique users per model
  const modelUsers = await prisma.$queryRaw<Array<{
    provider: string;
    model: string;
    userCount: bigint;
  }>>`
    SELECT
      provider,
      model,
      COUNT(DISTINCT "userId") as "userCount"
    FROM "UsageLog"
    WHERE timestamp >= ${startDate}
    GROUP BY provider, model
  `;

  return modelUsage.map(model => {
    const userCount = modelUsers.find(
      m => m.provider === model.provider && m.model === model.model
    )?.userCount || BigInt(0);

    return {
      provider: model.provider,
      model: model.model,
      users: Number(userCount),
      calls: model._count,
      cost: model._sum.cost || 0,
      tokens: model._sum.totalTokens || 0,
      avgCostPerCall: model._count > 0 ? (model._sum.cost || 0) / model._count : 0
    };
  }).sort((a, b) => b.calls - a.calls);
}

/**
 * Calculate feature usage across the product
 */
async function calculateFeatureUsage(startDate: Date) {
  const totalUsers = await prisma.user.count();
  const activeUsers = await prisma.user.count({
    where: {
      usageLogs: {
        some: {
          timestamp: { gte: startDate }
        }
      }
    }
  });

  // Feature 1: AI Chat (basic usage)
  const chatUsers = await prisma.user.count({
    where: {
      usageLogs: {
        some: {
          timestamp: { gte: startDate }
        }
      }
    }
  });

  // Feature 2: Thread Management (AI Optimize)
  const threadUsers = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(DISTINCT "userId") as count
    FROM "Thread"
    WHERE "createdAt" >= ${startDate}
  `;
  const threadUserCount = Number(threadUsers[0]?.count || BigInt(0));

  // Feature 3: Team Collaboration (multi-user orgs)
  const teamUsers = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(DISTINCT u.id) as count
    FROM "User" u
    INNER JOIN "Organization" o ON u."organizationId" = o.id
    WHERE (
      SELECT COUNT(*) FROM "User" u2 WHERE u2."organizationId" = o.id
    ) > 1
  `;
  const teamUserCount = Number(teamUsers[0]?.count || BigInt(0));

  // Feature 4: Cost Tracking (users viewing analytics)
  // Proxy: users with >10 API calls (actively tracking)
  const costTrackingUsers = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(DISTINCT "userId") as count
    FROM "UsageLog"
    WHERE timestamp >= ${startDate}
    GROUP BY "userId"
    HAVING COUNT(*) >= 10
  `;
  const costTrackingCount = costTrackingUsers.length;

  // Feature 5: Multi-provider (using 2+ providers)
  const multiProviderUsers = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(*) as count
    FROM (
      SELECT "userId", COUNT(DISTINCT provider) as providers
      FROM "UsageLog"
      WHERE timestamp >= ${startDate}
      GROUP BY "userId"
      HAVING COUNT(DISTINCT provider) >= 2
    ) AS multi_provider
  `;
  const multiProviderCount = Number(multiProviderUsers[0]?.count || BigInt(0));

  const features = [
    {
      name: 'AI Chat',
      description: 'Basic chat with AI models',
      users: chatUsers,
      adoptionRate: totalUsers > 0 ? (chatUsers / totalUsers) * 100 : 0,
      category: 'Core'
    },
    {
      name: 'Thread Management',
      description: 'AI Optimize with conversation threads',
      users: threadUserCount,
      adoptionRate: totalUsers > 0 ? (threadUserCount / totalUsers) * 100 : 0,
      category: 'Advanced'
    },
    {
      name: 'Team Collaboration',
      description: 'Multi-user organizations',
      users: teamUserCount,
      adoptionRate: totalUsers > 0 ? (teamUserCount / totalUsers) * 100 : 0,
      category: 'Team'
    },
    {
      name: 'Cost Tracking',
      description: 'Active cost monitoring',
      users: costTrackingCount,
      adoptionRate: totalUsers > 0 ? (costTrackingCount / totalUsers) * 100 : 0,
      category: 'Analytics'
    },
    {
      name: 'Multi-Provider',
      description: 'Using 2+ AI providers',
      users: multiProviderCount,
      adoptionRate: totalUsers > 0 ? (multiProviderCount / totalUsers) * 100 : 0,
      category: 'Advanced'
    }
  ];

  return {
    totalUsers,
    activeUsers,
    features: features.map(f => ({
      ...f,
      adoptionRate: Math.round(f.adoptionRate * 10) / 10,
      status: f.adoptionRate >= 50 ? 'high' : f.adoptionRate >= 25 ? 'medium' : 'low'
    })).sort((a, b) => b.adoptionRate - a.adoptionRate)
  };
}

/**
 * Calculate API endpoint statistics
 */
async function calculateApiEndpointStats(startDate: Date) {
  // Track API calls by provider as a proxy for endpoint usage
  const apiCalls = await prisma.usageLog.groupBy({
    by: ['provider'],
    where: {
      timestamp: { gte: startDate }
    },
    _count: true,
    _avg: {
      cost: true
    }
  });

  return apiCalls.map(call => ({
    endpoint: `${call.provider}/chat/completions`,
    calls: call._count,
    avgCost: call._avg.cost || 0
  }));
}

/**
 * Calculate adoption funnel
 * Signup → API Key Added → First Call → Regular Usage (5+ calls) → Power User (50+ calls)
 */
async function calculateAdoptionFunnel() {
  const totalSignups = await prisma.user.count();

  const usersWithApiKeys = await prisma.user.count({
    where: {
      apiKeys: { some: {} }
    }
  });

  const usersWithUsage = await prisma.user.count({
    where: {
      usageLogs: { some: {} }
    }
  });

  const regularUsers = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(DISTINCT "userId") as count
    FROM "UsageLog"
    GROUP BY "userId"
    HAVING COUNT(*) >= 5
  `;
  const regularUserCount = Number(regularUsers[0]?.count || BigInt(0));

  const powerUsers = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(DISTINCT "userId") as count
    FROM "UsageLog"
    GROUP BY "userId"
    HAVING COUNT(*) >= 50
  `;
  const powerUserCount = Number(powerUsers[0]?.count || BigInt(0));

  const funnel = [
    {
      stage: 'Signup',
      users: totalSignups,
      percentage: 100,
      dropoff: 0
    },
    {
      stage: 'API Key Added',
      users: usersWithApiKeys,
      percentage: totalSignups > 0 ? (usersWithApiKeys / totalSignups) * 100 : 0,
      dropoff: totalSignups - usersWithApiKeys
    },
    {
      stage: 'First API Call',
      users: usersWithUsage,
      percentage: totalSignups > 0 ? (usersWithUsage / totalSignups) * 100 : 0,
      dropoff: usersWithApiKeys - usersWithUsage
    },
    {
      stage: 'Regular User (5+ calls)',
      users: regularUserCount,
      percentage: totalSignups > 0 ? (regularUserCount / totalSignups) * 100 : 0,
      dropoff: usersWithUsage - regularUserCount
    },
    {
      stage: 'Power User (50+ calls)',
      users: powerUserCount,
      percentage: totalSignups > 0 ? (powerUserCount / totalSignups) * 100 : 0,
      dropoff: regularUserCount - powerUserCount
    }
  ];

  return funnel.map(stage => ({
    ...stage,
    percentage: Math.round(stage.percentage * 10) / 10,
    conversionFromPrevious: stage.stage === 'Signup' ? 100 :
      funnel[funnel.indexOf(stage) - 1].users > 0
        ? Math.round((stage.users / funnel[funnel.indexOf(stage) - 1].users) * 1000) / 10
        : 0
  }));
}

/**
 * Calculate feature combinations
 * Which features are used together?
 */
async function calculateFeatureCombinations(startDate: Date) {
  // Users using threads AND multiple providers
  const threadMultiProvider = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(DISTINCT u.id) as count
    FROM "User" u
    WHERE EXISTS (
      SELECT 1 FROM "Thread" t WHERE t."userId" = u.id AND t."createdAt" >= ${startDate}
    )
    AND (
      SELECT COUNT(DISTINCT provider) FROM "UsageLog" WHERE "userId" = u.id
    ) >= 2
  `;

  // Users in teams using threads
  const teamThreads = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(DISTINCT u.id) as count
    FROM "User" u
    INNER JOIN "Organization" o ON u."organizationId" = o.id
    WHERE (
      SELECT COUNT(*) FROM "User" u2 WHERE u2."organizationId" = o.id
    ) > 1
    AND EXISTS (
      SELECT 1 FROM "Thread" t WHERE t."userId" = u.id AND t."createdAt" >= ${startDate}
    )
  `;

  return [
    {
      combination: 'Threads + Multi-Provider',
      description: 'Advanced users using thread management with multiple AI providers',
      users: Number(threadMultiProvider[0]?.count || BigInt(0)),
      insight: 'Power users who leverage both features for comparison and complex workflows'
    },
    {
      combination: 'Team + Threads',
      description: 'Team members collaborating with thread management',
      users: Number(teamThreads[0]?.count || BigInt(0)),
      insight: 'Teams sharing and organizing AI conversations'
    }
  ];
}
