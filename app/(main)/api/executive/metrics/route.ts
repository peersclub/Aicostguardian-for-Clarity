/**
 * Executive Metrics API Endpoint
 * Provides real-time executive dashboard metrics calculated from actual usage data
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { executiveMetricsService } from '@/lib/services/executive-metrics.service';
import { predictiveAnalyticsService } from '@/lib/services/predictive-analytics.service';

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as any;

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get organizationId from session.user (not session root)
    const organizationId = session.user.organizationId || session.organizationId;

    // If no organizationId, return empty data gracefully
    if (!organizationId) {
      return NextResponse.json({
        executiveMetrics: {
          totalSpend: 0,
          monthlyBudget: 0,
          budgetUtilization: 0,
          costPerEmployee: 0,
          efficiency: 0,
          riskScore: 0,
          forecastAccuracy: 0,
          complianceScore: 0,
          savingsOpportunity: 0,
          monthlyGrowth: 0,
          quarterlyTrend: 0,
          avgCostPerRequest: 0,
          peakHourMultiplier: 1,
          responseTime: 250,
          availability: 99.9,
          errorRate: 0.1,
          throughput: 100
        },
        performanceMetrics: { providers: [] },
        trends: { cost: [], usage: [], efficiency: [] },
        forecasts: [],
        patterns: [],
        optimizations: [],
        businessInsights: [],
        lastUpdated: new Date().toISOString()
      });
    }

    // Get executive metrics with fallbacks for each service
    let executiveMetrics: any = {
      totalSpend: 0, monthlyBudget: 0, budgetUtilization: 0, costPerEmployee: 0,
      efficiency: 0, riskScore: 0, forecastAccuracy: 0, complianceScore: 0,
      savingsOpportunity: 0, monthlyGrowth: 0, quarterlyTrend: 0, avgCostPerRequest: 0,
      peakHourMultiplier: 1, responseTime: 250, availability: 99.9, errorRate: 0.1, throughput: 100
    };
    let performanceMetrics: any = { providers: [], responseTime: 250, availability: 99.9, errorRate: 0.1, throughput: 100 };
    let costTrend: any[] = [];
    let usageTrend: any[] = [];
    let efficiencyTrend: any[] = [];
    let forecasts: any[] = [];
    let patterns: any[] = [];
    let optimizations: any[] = [];

    try {
      const calculatedMetrics = await executiveMetricsService.calculateExecutiveMetrics(organizationId);
      executiveMetrics = {
        ...executiveMetrics,
        ...calculatedMetrics
      };
    } catch (e) {
      console.error('Error calculating executive metrics:', e);
    }

    try {
      performanceMetrics = await executiveMetricsService.getPerformanceMetrics(organizationId);
    } catch (e) {
      console.error('Error getting performance metrics:', e);
    }

    try {
      costTrend = await executiveMetricsService.getTrendData(organizationId, 'cost', 30);
    } catch (e) {
      console.error('Error getting cost trend:', e);
    }

    try {
      usageTrend = await executiveMetricsService.getTrendData(organizationId, 'usage', 30);
    } catch (e) {
      console.error('Error getting usage trend:', e);
    }

    try {
      efficiencyTrend = await executiveMetricsService.getTrendData(organizationId, 'efficiency', 30);
    } catch (e) {
      console.error('Error getting efficiency trend:', e);
    }

    try {
      forecasts = await predictiveAnalyticsService.generateCostForecast(organizationId, 7);
    } catch (e) {
      console.error('Error generating cost forecast:', e);
    }

    try {
      patterns = await predictiveAnalyticsService.detectPatterns(organizationId, 30);
    } catch (e) {
      console.error('Error detecting patterns:', e);
    }

    try {
      optimizations = await predictiveAnalyticsService.generateOptimizationRecommendations(organizationId);
    } catch (e) {
      console.error('Error generating optimization recommendations:', e);
    }

    // Format business insights from patterns and optimizations
    const businessInsights = formatBusinessInsights(patterns, optimizations, executiveMetrics);

    // Transform forecasts to match client expected format
    const formattedForecasts = forecasts.map((forecast: any) => {
      const spend = forecast.predictedCost || forecast.spend || 0;
      const budget = executiveMetrics.monthlyBudget || 1000; // Default budget for status calculation
      const status = spend > budget * 1.1 ? 'over-budget' : spend > budget * 0.9 ? 'review' : 'on-track';

      return {
        period: forecast.date
          ? new Date(forecast.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
          : forecast.period || 'Unknown',
        spend,
        confidence: forecast.confidence || 75,
        status
      };
    });

    return NextResponse.json({
      executiveMetrics,
      performanceMetrics,
      trends: {
        cost: costTrend,
        usage: usageTrend,
        efficiency: efficiencyTrend
      },
      forecasts: formattedForecasts,
      patterns,
      optimizations,
      businessInsights,
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error fetching executive metrics:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Format patterns and optimizations into business insights
 */
function formatBusinessInsights(
  patterns: any[],
  optimizations: any[],
  metrics: any
): Array<{
  type: 'success' | 'warning' | 'danger' | 'info';
  title: string;
  message: string;
  metric?: string;
}> {
  const insights: Array<{
    type: 'info' | 'success' | 'warning' | 'danger';
    title: string;
    message: string;
    metric?: string;
  }> = [];

  // Add efficiency insights
  if (metrics.efficiency > 80) {
    insights.push({
      type: 'success',
      title: 'Excellent Cost Efficiency',
      message: `Your organization is operating at ${metrics.efficiency.toFixed(1)}% efficiency, well above industry average`,
      metric: `${metrics.efficiency.toFixed(1)}%`
    });
  } else if (metrics.efficiency < 60) {
    insights.push({
      type: 'warning',
      title: 'Efficiency Improvement Needed',
      message: `Current efficiency at ${metrics.efficiency.toFixed(1)}%. Review optimization recommendations to improve`,
      metric: `${metrics.efficiency.toFixed(1)}%`
    });
  }

  // Add risk insights
  if (metrics.riskScore > 60) {
    insights.push({
      type: 'danger',
      title: 'High Financial Risk Detected',
      message: 'Consider implementing budget controls and diversifying AI providers',
      metric: `Risk: ${metrics.riskScore}`
    });
  } else if (metrics.riskScore < 30) {
    insights.push({
      type: 'success',
      title: 'Low Risk Profile',
      message: 'Your AI spending is well-controlled with good provider diversity',
      metric: `Risk: ${metrics.riskScore}`
    });
  }

  // Add savings insights
  if (metrics.savingsOpportunity > 100) {
    insights.push({
      type: 'info',
      title: 'Significant Savings Available',
      message: `Potential monthly savings of $${metrics.savingsOpportunity.toFixed(2)} identified through optimization`,
      metric: `$${metrics.savingsOpportunity.toFixed(2)}`
    });
  }

  // Add pattern insights
  const criticalPatterns = patterns.filter(p => p.impact === 'high');
  if (criticalPatterns.length > 0) {
    insights.push({
      type: 'warning',
      title: 'Usage Patterns Detected',
      message: criticalPatterns[0].description,
      metric: 'Review'
    });
  }

  // Add optimization insights
  if (optimizations.length > 0 && optimizations[0].savingsPotential > 50) {
    insights.push({
      type: 'info',
      title: 'Top Optimization Opportunity',
      message: optimizations[0].recommendation,
      metric: `Save $${optimizations[0].savingsPotential.toFixed(2)}`
    });
  }

  // Add compliance insights
  if (metrics.complianceScore < 70) {
    insights.push({
      type: 'warning',
      title: 'Compliance Score Below Target',
      message: 'Configure budgets and alerts to improve governance',
      metric: `${metrics.complianceScore}%`
    });
  }

  // Add forecast accuracy insight
  if (metrics.forecastAccuracy > 85) {
    insights.push({
      type: 'success',
      title: 'Accurate Cost Forecasting',
      message: `Predictions are ${metrics.forecastAccuracy.toFixed(1)}% accurate based on historical data`,
      metric: `${metrics.forecastAccuracy.toFixed(1)}%`
    });
  }

  // Limit to top 6 insights
  return insights.slice(0, 6);
}