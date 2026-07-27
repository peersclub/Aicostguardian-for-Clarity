import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { predictiveAnalyticsService } from '@/lib/services/predictive-analytics.service';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

/**
 * GET /api/analytics/predictions
 * Get predictive analytics and forecasts
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'forecast'; // forecast | anomalies | optimizations
    const days = parseInt(searchParams.get('days') || '30');

    // Get user's organization
    const userId = session.user.id;
    const organizationId = session.user.organizationId;

    if (!organizationId) {
      return NextResponse.json(
        { error: 'User not associated with an organization' },
        { status: 400 }
      );
    }

    const analyticsService = predictiveAnalyticsService;
    let data;

    switch (type) {
      case 'forecast':
        // Get spending forecast
        const forecast = await analyticsService.generateCostForecast(organizationId, 30);
        const monthlyForecast = await analyticsService.generateCostForecast(organizationId, 90);

        data = {
          type: 'forecast',
          current: forecast[0] || null,
          monthly: monthlyForecast,
          summary: {
            predictedNextMonth: forecast[0]?.predictedCost || 0,
            confidence: forecast[0]?.confidence || 0,
            trend: forecast.length > 1 ? (forecast[forecast.length - 1].predictedCost > forecast[0].predictedCost ? 'up' : 'down') : 'stable',
            riskLevel: forecast[0]?.confidence < 0.7 ? 'high' : 'low',
          },
        };
        break;

      case 'anomalies':
        // Detect patterns (includes anomalies)
        const patterns = await analyticsService.detectPatterns(organizationId, days);
        const anomalies = patterns.filter(p => p.type === 'anomaly' || p.type === 'spike');

        data = {
          type: 'anomalies',
          anomalies,
          summary: {
            total: anomalies.length,
            critical: anomalies.filter(a => a.impact === 'high').length,
            warnings: anomalies.filter(a => a.impact === 'medium').length,
            info: anomalies.filter(a => a.impact === 'low').length,
          },
        };
        break;

      case 'optimizations':
        // Get optimization recommendations
        const optimizations = await analyticsService.generateOptimizationRecommendations(organizationId);

        data = {
          type: 'optimizations',
          recommendations: optimizations,
          summary: {
            total: optimizations.length,
            totalSavings: optimizations.reduce((sum, opt) => sum + opt.savingsPotential, 0),
            highPriority: optimizations.filter(o => o.confidence > 0.8).length,
            mediumPriority: optimizations.filter(o => o.confidence >= 0.5 && o.confidence <= 0.8).length,
            lowPriority: optimizations.filter(o => o.confidence < 0.5).length,
          },
        };
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid type parameter' },
          { status: 400 }
        );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error generating predictions:', error);
    return NextResponse.json(
      { error: 'Failed to generate predictions' },
      { status: 500 }
    );
  }
}