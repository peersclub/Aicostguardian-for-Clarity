import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { startOfMonth, endOfMonth, startOfDay, endOfDay, subDays } from 'date-fns';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

/**
 * GET /api/organization/usage
 * Get organization usage statistics and analytics
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'month'; // day, week, month
    const departmentId = searchParams.get('departmentId');
    const userId = session.user.id;

    // Get user's organization
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        organizationId: true,
        role: true,
      },
    });

    if (!user?.organizationId) {
      return NextResponse.json(
        { error: 'User not associated with an organization' },
        { status: 400 }
      );
    }

    // Calculate date range
    const now = new Date();
    let startDate: Date;
    let endDate = now;

    switch (period) {
      case 'day':
        startDate = startOfDay(now);
        endDate = endOfDay(now);
        break;
      case 'week':
        startDate = subDays(now, 7);
        break;
      case 'month':
      default:
        startDate = startOfMonth(now);
        endDate = endOfMonth(now);
        break;
    }

    // Build where clause
    const whereClause: any = {
      timestamp: {
        gte: startDate,
        lte: endDate,
      },
    };

    // Add organization filter
    if (user.organizationId) {
      whereClause.OR = [
        { userId: { in: await getUserIdsInOrg(user.organizationId) } },
        { organizationId: user.organizationId },
      ];
    }

    // Add department filter if specified
    if (departmentId) {
      const deptUserIds = await getUserIdsInDepartment(departmentId);
      whereClause.userId = { in: deptUserIds };
    }

    // Get usage statistics
    // @ts-ignore - Complex Prisma transaction typing
    const [
      totalUsage,
      userUsage,
      departmentUsage,
      providerUsage,
      dailyUsage,
      topUsers,
      topModels,
    ] = (await prisma.$transaction([
      // Total organization usage
      prisma.usageLog.aggregate({
        where: whereClause,
        _sum: {
          totalTokens: true,
          promptTokens: true,
          completionTokens: true,
          cost: true,
        },
        _count: {
          id: true,
        },
      }),

      // Usage by user
      prisma.usageLog.groupBy({
        by: ['userId'],
        where: whereClause,
        _sum: {
          totalTokens: true,
          cost: true,
        },
        _count: {
          id: true,
        },
        orderBy: {
          _sum: {
            cost: 'desc',
          },
        },
        take: 10,
      }),

      // Usage by department
      prisma.$queryRaw`
        SELECT
          d.id as departmentId,
          d.name as departmentName,
          COUNT(ul.id) as requestCount,
          SUM(ul."totalTokens") as totalTokens,
          SUM(ul.cost) as totalCost
        FROM "UsageLog" ul
        JOIN "User" u ON ul."userId" = u.id
        LEFT JOIN "Department" d ON u."departmentId" = d.id
        WHERE u."organizationId" = ${user.organizationId}
          AND ul."timestamp" >= ${startDate}
          AND ul."timestamp" <= ${endDate}
        GROUP BY d.id, d.name
        ORDER BY totalCost DESC
      `,

      // Usage by provider
      prisma.usageLog.groupBy({
        by: ['provider'],
        where: whereClause,
        _sum: {
          totalTokens: true,
          cost: true,
        },
        _count: {
          id: true,
        },
        orderBy: {
          _sum: {
            cost: 'desc',
          },
        },
      }),

      // Daily usage trend
      prisma.$queryRaw`
        SELECT
          DATE("timestamp") as date,
          COUNT(id) as requests,
          SUM("totalTokens") as tokens,
          SUM(cost) as cost
        FROM "UsageLog"
        WHERE "timestamp" >= ${startDate}
          AND "timestamp" <= ${endDate}
          ${user.organizationId ? Prisma.sql`
            AND "userId" IN (
              SELECT id FROM "User" WHERE "organizationId" = ${user.organizationId}
            )
          ` : Prisma.sql``}
        GROUP BY DATE("timestamp")
        ORDER BY date ASC
      `,

      // Top users by usage
      prisma.$queryRaw`
        SELECT
          u.id,
          u.name,
          u.email,
          u."jobTitle",
          d.name as departmentName,
          COUNT(ul.id) as requestCount,
          SUM(ul."totalTokens") as totalTokens,
          SUM(ul.cost) as totalCost
        FROM "UsageLog" ul
        JOIN "User" u ON ul."userId" = u.id
        LEFT JOIN "Department" d ON u."departmentId" = d.id
        WHERE u."organizationId" = ${user.organizationId}
          AND ul."timestamp" >= ${startDate}
          AND ul."timestamp" <= ${endDate}
        GROUP BY u.id, u.name, u.email, u."jobTitle", d.name
        ORDER BY totalCost DESC
        LIMIT 10
      `,

      // Top models used
      prisma.usageLog.groupBy({
        by: ['model'],
        where: whereClause,
        _count: {
          id: true,
        },
        _sum: {
          totalTokens: true,
          cost: true,
        },
        orderBy: {
          _count: {
            id: 'desc',
          },
        },
        take: 10,
      }),
    ])) as any;

    // Get organization limits and budget
    const organization = await prisma.organization.findUnique({
      where: { id: user.organizationId },
      select: {
        subscription: true,
        name: true,
        _count: {
          select: {
            users: true,
          },
        },
      },
    });

    // Calculate usage percentages
    const currentSpend = totalUsage._sum.cost || 0;
    // Default limits - these would come from organization settings in production
    const spendingLimit = 10000; // Default $10k monthly limit
    const usagePercentage = spendingLimit > 0
      ? (currentSpend / spendingLimit) * 100
      : 0;

    // Check if alert threshold is reached
    const alertThreshold = 80; // Default 80% threshold
    const shouldAlert = usagePercentage >= alertThreshold;

    // Format response
    const response = {
      period: {
        start: startDate.toISOString(),
        end: endDate.toISOString(),
      },
      summary: {
        totalRequests: totalUsage._count.id || 0,
        totalTokens: totalUsage._sum.totalTokens || 0,
        promptTokens: totalUsage._sum.promptTokens || 0,
        completionTokens: totalUsage._sum.completionTokens || 0,
        totalCost: currentSpend,
        averageCostPerRequest: totalUsage._count.id > 0
          ? currentSpend / totalUsage._count.id
          : 0,
      },
      limits: {
        spendingLimit,
        currentSpend,
        usagePercentage,
        alertThreshold,
        shouldAlert,
        userLimit: 100, // Default user limit
        currentUsers: organization?._count.users || 0,
      },
      breakdown: {
        byDepartment: departmentUsage.map((dept: any) => ({
          id: dept.departmentid,
          name: dept.departmentname || 'Unassigned',
          requests: Number(dept.requestcount),
          tokens: Number(dept.totaltokens) || 0,
          cost: Number(dept.totalcost) || 0,
        })),
        byProvider: providerUsage.map((provider: any) => ({
          provider: provider.provider,
          requests: provider._count.id,
          tokens: provider._sum.totalTokens || 0,
          cost: provider._sum.cost || 0,
        })),
        byModel: topModels.map((model: any) => ({
          model: model.model,
          requests: model._count.id,
          tokens: model._sum.totalTokens || 0,
          cost: model._sum.cost || 0,
        })),
      },
      topUsers: topUsers.map((user: any) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        jobTitle: user.jobtitle,
        department: user.departmentname,
        requests: Number(user.requestcount),
        tokens: Number(user.totaltokens) || 0,
        cost: Number(user.totalcost) || 0,
      })),
      trend: dailyUsage.map((day: any) => ({
        date: day.date,
        requests: Number(day.requests),
        tokens: Number(day.tokens) || 0,
        cost: Number(day.cost) || 0,
      })),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching organization usage:', error);
    return NextResponse.json(
      { error: 'Failed to fetch organization usage' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/organization/usage
 * Track new usage (called by AI completion endpoints)
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();

    const {
      provider,
      model,
      promptTokens,
      completionTokens,
      totalTokens,
      cost,
      threadId,
      messageId,
      metadata,
    } = body;

    // Get user's organization and department
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        organizationId: true,
        departmentId: true,
      },
    });

    // Ensure user has organization
    if (!user?.organizationId) {
      return NextResponse.json({
        error: 'User must be associated with an organization to track usage'
      }, { status: 400 });
    }

    // Create usage log with organization context
    const usageLog = await prisma.usageLog.create({
      data: {
        userId,
        organizationId: user.organizationId,
        departmentId: user.departmentId,
        provider,
        model,
        promptTokens: promptTokens || 0,
        completionTokens: completionTokens || 0,
        totalTokens: totalTokens || 0,
        cost: cost || 0,
        metadata: {
          ...metadata,
          threadId,
          messageId,
          endpoint: '/api/aioptimise',
          statusCode: 200,
          latency: 0,
        },
      },
    });

    // Update organization spending if applicable
    // Note: Alert creation would be based on organization settings in production
    // Currently disabled as Organization model doesn't have spendingLimit/alertThreshold fields
    if (user?.organizationId && cost > 0) {
      // Future: Check spending limits and create alerts
      // This would require adding spendingLimit and alertThreshold fields to Organization model
    }

    // Update department budget tracking if applicable
    if (user?.departmentId && cost > 0) {
      const department = await prisma.department.findUnique({
        where: { id: user.departmentId },
        select: {
          monthlyBudget: true,
          spendingLimit: true,
        },
      });

      if (department?.monthlyBudget) {
        // Get current month's department spending
        const startOfMonthDate = startOfMonth(new Date());
        const deptSpending = await prisma.usageLog.aggregate({
          where: {
            timestamp: { gte: startOfMonthDate },
            userId: {
              in: await getUserIdsInDepartment(user.departmentId),
            },
          },
          _sum: { cost: true },
        });

        const totalDeptSpending = deptSpending._sum.cost || 0;

        // Check if department exceeded budget
        if (totalDeptSpending > department.monthlyBudget) {
          await prisma.alert.create({
            data: {
              userId: userId,
              type: 'BUDGET',
              provider: 'SYSTEM',
              threshold: department.monthlyBudget,
              message: `Department has exceeded monthly budget ($${totalDeptSpending.toFixed(2)} of $${department.monthlyBudget})`,
              metadata: {
                severity: 'HIGH',
                title: 'Department Budget Exceeded',
                departmentId: user.departmentId,
                totalSpending: totalDeptSpending,
                budget: department.monthlyBudget,
              },
            },
          });
        }
      }
    }

    return NextResponse.json({
      success: true,
      usageId: usageLog.id,
    });
  } catch (error) {
    console.error('Error tracking usage:', error);
    return NextResponse.json(
      { error: 'Failed to track usage' },
      { status: 500 }
    );
  }
}

// Helper functions
async function getUserIdsInOrg(organizationId: string): Promise<string[]> {
  const users = await prisma.user.findMany({
    where: { organizationId },
    select: { id: true },
  });
  return users.map(u => u.id);
}

async function getUserIdsInDepartment(departmentId: string): Promise<string[]> {
  const users = await prisma.user.findMany({
    where: { departmentId },
    select: { id: true },
  });
  return users.map(u => u.id);
}