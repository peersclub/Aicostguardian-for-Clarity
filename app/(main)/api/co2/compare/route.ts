import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { PrismaClient } from '@prisma/client';
import { co2CalculationService } from '@/lib/services/co2-calculation.service';

const prisma = new PrismaClient();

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
    const modelsParam = searchParams.get('models');
    const period = searchParams.get('period') || 'month';

    if (!modelsParam) {
      return NextResponse.json(
        { error: 'Models parameter required (comma-separated)' },
        { status: 400 }
      );
    }

    const models = modelsParam.split(',').map(m => m.trim());

    if (models.length < 2) {
      return NextResponse.json(
        { error: 'At least 2 models required for comparison' },
        { status: 400 }
      );
    }

    // Get period dates
    const endDate = new Date();
    const startDate = new Date();

    switch (period) {
      case 'day':
        startDate.setDate(endDate.getDate() - 1);
        break;
      case 'week':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case 'month':
      default:
        startDate.setMonth(endDate.getMonth() - 1);
        break;
    }

    // Get stats for each model
    const modelStats = [];

    for (const model of models) {
      // Parse provider:model format
      const [provider, modelName] = model.includes(':')
        ? model.split(':')
        : ['', model];

      // Get usage logs for this model
      const logs = await prisma.usageLog.aggregate({
        where: {
          userId: session.user.id,
          ...(provider ? { provider } : {}),
          ...(modelName ? { model: modelName } : { model }),
          timestamp: {
            gte: startDate,
            lte: endDate
          }
        },
        _sum: {
          co2EmissionsGrams: true,
          energyConsumptionKwh: true,
          totalTokens: true
        },
        _count: {
          _all: true
        }
      });

      // Get benchmark for this model
      const benchmark = await prisma.co2Benchmark.findFirst({
        where: {
          ...(provider ? { provider } : {}),
          ...(modelName ? { model: modelName } : { model })
        }
      });

      modelStats.push({
        model: model,
        provider: provider || benchmark?.provider || 'unknown',
        modelName: modelName || model,
        totalCo2Grams: logs._sum.co2EmissionsGrams || 0,
        totalEnergyKwh: logs._sum.energyConsumptionKwh || 0,
        totalTokens: logs._sum.totalTokens || 0,
        queryCount: logs._count._all,
        avgCo2PerQuery: logs._count._all > 0
          ? (logs._sum.co2EmissionsGrams || 0) / logs._count._all
          : 0,
        energyPerMToken: benchmark?.energyPerMToken || 0,
        renewablePercent: benchmark?.renewablePercent || 0,
        dataCenter: benchmark?.dataCenter || 'unknown',
      });
    }

    // Sort by CO2 efficiency (lowest first)
    modelStats.sort((a, b) => a.avgCo2PerQuery - b.avgCo2PerQuery);

    // Calculate savings between models
    const comparisons = [];
    const baseline = modelStats[modelStats.length - 1]; // Highest CO2 model

    for (const stat of modelStats) {
      if (stat.model !== baseline.model) {
        const savingsGrams = baseline.totalCo2Grams - stat.totalCo2Grams;
        const savingsPercent = baseline.totalCo2Grams > 0
          ? (savingsGrams / baseline.totalCo2Grams) * 100
          : 0;

        comparisons.push({
          model: stat.model,
          vsBaseline: baseline.model,
          savingsGrams,
          savingsPercent,
          recommendation: savingsPercent > 20
            ? `Switch to ${stat.model} for ${savingsPercent.toFixed(1)}% CO2 reduction`
            : null
        });
      }
    }

    return NextResponse.json({
      period: { start: startDate, end: endDate },
      models: modelStats,
      comparisons,
      mostEfficient: modelStats[0],
      leastEfficient: baseline,
      recommendation: modelStats[0].model !== baseline.model
        ? `Using ${modelStats[0].model} instead of ${baseline.model} could save ${((baseline.avgCo2PerQuery - modelStats[0].avgCo2PerQuery) / baseline.avgCo2PerQuery * 100).toFixed(1)}% CO2 per query`
        : 'You are already using the most efficient model'
    });

  } catch (error) {
    console.error('Error comparing CO2 models:', error);
    return NextResponse.json(
      { error: 'Failed to compare models' },
      { status: 500 }
    );
  }
}