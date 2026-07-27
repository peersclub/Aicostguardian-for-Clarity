'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  LineChart,
  TrendingUp,
  TrendingDown,
  User,
  Zap,
  Users,
  Rocket,
  AlertTriangle,
  CheckCircle,
  Trophy,
  Target,
  ArrowUp,
  ArrowDown,
  Activity
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';

interface ProductMetrics {
  activeUsers: {
    dau: { count: number; change: number; trend: string };
    wau: { count: number; percentage: number };
    mau: { count: number; trend: string };
  };
  activation: {
    newUsers: number;
    activatedUsers: number;
    activationRate: number;
    avgTimeToActivation: number;
    benchmark: { target: number; status: string };
  };
  retention: {
    day1: { cohortSize: number; retained: number; rate: number };
    day7: { cohortSize: number; retained: number; rate: number };
    day30: { cohortSize: number; retained: number; rate: number };
  };
  stickiness: {
    dau: number;
    mau: number;
    ratio: number;
    status: string;
  };
  growth: {
    totalUsers: number;
    newUsersThisMonth: number;
    newUsersLastMonth: number;
    growthRate: number;
    trend: string;
    byTier: Array<{ tier: string; count: number }>;
  };
}

interface FeatureAdoption {
  providers: Array<{
    provider: string;
    usersWithKey: number;
    usersActuallyUsing: number;
    setupRate: number;
    activationRate: number;
    totalCalls: number;
    totalCost: number;
  }>;
  features: {
    totalUsers: number;
    activeUsers: number;
    features: Array<{
      name: string;
      description: string;
      users: number;
      adoptionRate: number;
      category: string;
      status: string;
    }>;
  };
  funnel: Array<{
    stage: string;
    users: number;
    percentage: number;
    dropoff: number;
    conversionFromPrevious: number;
  }>;
}

interface UserJourney {
  timeToValue: {
    cohortSize: number;
    avgTimeToApiKey: number;
    avgTimeToFirstCall: number;
    avgTimeToEngagement: number;
    distribution: {
      immediate: number;
      sameDay: number;
      within3Days: number;
      within7Days: number;
      moreThan7Days: number;
      never: number;
      percentages: {
        immediate: number;
        sameDay: number;
        within3Days: number;
        within7Days: number;
        moreThan7Days: number;
        never: number;
      };
    };
  };
  onboarding: {
    totalCohort: number;
    steps: Array<{
      step: number;
      name: string;
      users: number;
      percentage: number;
      dropoff: number;
    }>;
    completionRate: number;
  };
  dropoffs: Array<{
    dropoffPoint: string;
    users: number;
    percentage: number;
    severity: string;
    recommendation: string;
  }>;
  milestones: Array<{
    milestone: string;
    users: number;
    percentage: number;
  }>;
}

export default function ProductOwnerTab() {
  const [loading, setLoading] = useState(true);
  const [metricsData, setMetricsData] = useState<ProductMetrics | null>(null);
  const [adoptionData, setAdoptionData] = useState<FeatureAdoption | null>(null);
  const [journeyData, setJourneyData] = useState<UserJourney | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState('30');

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [metricsRes, adoptionRes, journeyRes] = await Promise.all([
        fetch('/api/product-owner/metrics'),
        fetch(`/api/product-owner/feature-adoption?period=${period}`),
        fetch(`/api/product-owner/user-journey?period=${period}`)
      ]);

      if (!metricsRes.ok || !adoptionRes.ok || !journeyRes.ok) {
        const metricsError = !metricsRes.ok ? await metricsRes.text() : null;
        const adoptionError = !adoptionRes.ok ? await adoptionRes.text() : null;
        const journeyError = !journeyRes.ok ? await journeyRes.text() : null;

        console.error('API Errors:', { metricsError, adoptionError, journeyError });
        throw new Error(`Failed to fetch data: ${metricsError || adoptionError || journeyError || 'Unknown error'}`);
      }

      const [metrics, adoption, journey] = await Promise.all([
        metricsRes.json(),
        adoptionRes.json(),
        journeyRes.json()
      ]);

      setMetricsData(metrics.metrics);
      setAdoptionData(adoption.adoption);
      setJourneyData(journey.journey);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
      case 'growing':
      case 'improving':
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'down':
      case 'declining':
        return <TrendingDown className="w-4 h-4 text-red-500" />;
      default:
        return <Activity className="w-4 h-4 text-blue-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent':
      case 'good':
      case 'high':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'fair':
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'poor':
      case 'low':
      case 'critical':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-gray-700 text-gray-300 border-gray-600';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'high':
        return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      default:
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="h-12 w-full bg-gray-800" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Skeleton className="h-32 bg-gray-800" />
          <Skeleton className="h-32 bg-gray-800" />
          <Skeleton className="h-32 bg-gray-800" />
          <Skeleton className="h-32 bg-gray-800" />
        </div>
        <Skeleton className="h-96 w-full bg-gray-800" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error Loading Product Metrics</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!metricsData || !adoptionData || !journeyData) {
    return (
      <div className="p-6">
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>No Data Available</AlertTitle>
          <AlertDescription>Product metrics data is not available</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Trophy className="w-6 h-6 text-yellow-500" /> Product Owner Dashboard
        </h2>
        <p className="text-gray-400">
          Complete visibility into AI Cost Guardian's product health, feature adoption, and user journeys
        </p>

        <Alert className="bg-blue-900/20 border-blue-800 text-blue-200">
          <Target className="h-4 w-4" />
          <AlertTitle>Data-Driven Product Management</AlertTitle>
          <AlertDescription>
            Use these metrics to make informed decisions about features, pricing, marketing, and product strategy.
          </AlertDescription>
        </Alert>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-gray-900/50 border border-gray-800">
          <TabsTrigger value="overview" className="data-[state=active]:bg-gray-800">
            <LineChart className="w-4 h-4 mr-2" /> Overview
          </TabsTrigger>
          <TabsTrigger value="features" className="data-[state=active]:bg-gray-800">
            <Rocket className="w-4 h-4 mr-2" /> Feature Adoption
          </TabsTrigger>
          <TabsTrigger value="journey" className="data-[state=active]:bg-gray-800">
            <Users className="w-4 h-4 mr-2" /> User Journey
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-gray-900/50 border-gray-800">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-gray-400">Monthly Active Users</p>
                    <h3 className="text-2xl font-bold text-white mt-2">{metricsData.activeUsers.mau.count}</h3>
                  </div>
                  <div className="p-2 bg-gray-800 rounded-lg">
                    <User className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
                <div className="flex items-center mt-4 text-sm">
                  {getTrendIcon(metricsData.activeUsers.mau.trend)}
                  <span className="ml-2 text-gray-400">Total MAU</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-900/50 border-gray-800">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-gray-400">Daily Active Users</p>
                    <h3 className="text-2xl font-bold text-white mt-2">{metricsData.activeUsers.dau.count}</h3>
                  </div>
                  <div className="p-2 bg-gray-800 rounded-lg">
                    <User className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
                <div className="flex items-center mt-4 text-sm">
                  {metricsData.activeUsers.dau.change > 0 ? (
                    <ArrowUp className="w-4 h-4 text-green-500" />
                  ) : (
                    <ArrowDown className="w-4 h-4 text-red-500" />
                  )}
                  <span className={`ml-1 ${metricsData.activeUsers.dau.change > 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {Math.abs(metricsData.activeUsers.dau.change).toFixed(1)}%
                  </span>
                  <span className="ml-1 text-gray-400">vs yesterday</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-900/50 border-gray-800">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-gray-400">Activation Rate</p>
                    <h3 className="text-2xl font-bold text-white mt-2">{metricsData.activation.activationRate}%</h3>
                  </div>
                  <div className="p-2 bg-gray-800 rounded-lg">
                    <Zap className="w-4 h-4 text-yellow-500" />
                  </div>
                </div>
                <div className="flex items-center mt-4 text-sm">
                  <span className={metricsData.activation.benchmark.status === 'good' ? 'text-green-500' : 'text-red-500'}>
                    Target: {metricsData.activation.benchmark.target}%
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-900/50 border-gray-800">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-gray-400">Stickiness Ratio</p>
                    <h3 className="text-2xl font-bold text-white mt-2">{metricsData.stickiness.ratio}%</h3>
                  </div>
                  <div className="p-2 bg-gray-800 rounded-lg">
                    <Activity className="w-4 h-4 text-blue-500" />
                  </div>
                </div>
                <div className="mt-4">
                  <Badge className={getStatusColor(metricsData.stickiness.status)}>
                    {metricsData.stickiness.status.toUpperCase()}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Growth & Retention */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-gray-900/50 border-gray-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Rocket className="w-5 h-5 text-purple-500" /> Growth Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <p className="text-sm text-gray-400">Total Users</p>
                    <p className="text-2xl font-bold text-white">{metricsData.growth.totalUsers.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Growth Rate (MoM)</p>
                    <div className="flex items-center gap-2">
                      <p className={`text-2xl font-bold ${metricsData.growth.growthRate > 0 ? 'text-green-500' : 'text-red-500'}`}>
                        {metricsData.growth.growthRate}%
                      </p>
                      {getTrendIcon(metricsData.growth.trend)}
                    </div>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between p-3 bg-gray-800/50 rounded-lg">
                    <span className="text-gray-400">New Users This Month</span>
                    <span className="text-white font-medium">{metricsData.growth.newUsersThisMonth}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-gray-800/50 rounded-lg">
                    <span className="text-gray-400">New Users Last Month</span>
                    <span className="text-white font-medium">{metricsData.growth.newUsersLastMonth}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-900/50 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white">Retention Rates</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-gray-400">Day 1 Retention</span>
                    <span className="text-sm font-bold text-white">{metricsData.retention.day1.rate.toFixed(1)}%</span>
                  </div>
                  <Progress value={metricsData.retention.day1.rate} className="h-2" />
                  <p className="text-xs text-gray-500 mt-1">
                    {metricsData.retention.day1.retained} of {metricsData.retention.day1.cohortSize} users
                  </p>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-gray-400">Day 7 Retention</span>
                    <span className="text-sm font-bold text-white">{metricsData.retention.day7.rate.toFixed(1)}%</span>
                  </div>
                  <Progress value={metricsData.retention.day7.rate} className="h-2" />
                  <p className="text-xs text-gray-500 mt-1">
                    {metricsData.retention.day7.retained} of {metricsData.retention.day7.cohortSize} users
                  </p>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-gray-400">Day 30 Retention</span>
                    <span className="text-sm font-bold text-white">{metricsData.retention.day30.rate.toFixed(1)}%</span>
                  </div>
                  <Progress value={metricsData.retention.day30.rate} className="h-2" />
                  <p className="text-xs text-gray-500 mt-1">
                    {metricsData.retention.day30.retained} of {metricsData.retention.day30.cohortSize} users
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Activation Metrics */}
          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Zap className="w-5 h-5 text-yellow-500" /> Activation & Time to Value
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div>
                  <p className="text-sm text-gray-400">New Users (30d)</p>
                  <p className="text-2xl font-bold text-white">{metricsData.activation.newUsers}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Activated Users</p>
                  <div className="flex items-baseline gap-2">
                    <p className="text-2xl font-bold text-white">{metricsData.activation.activatedUsers}</p>
                    <span className="text-sm text-gray-500">/ {metricsData.activation.newUsers}</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Avg Time to Activation</p>
                  <p className="text-2xl font-bold text-white">{metricsData.activation.avgTimeToActivation} days</p>
                </div>
              </div>
              <Badge className={metricsData.activation.benchmark.status === 'good' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}>
                {metricsData.activation.benchmark.status === 'good' ? 'Above Target' : 'Below Target'} -
                Current: {metricsData.activation.activationRate.toFixed(1)}% |
                Target: {metricsData.activation.benchmark.target}%
              </Badge>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Feature Adoption Tab */}
        <TabsContent value="features" className="space-y-6">
          {/* Provider Adoption */}
          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white">Provider Adoption</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-gray-400 border-b border-gray-800">
                    <tr>
                      <th className="py-3 px-4">Provider</th>
                      <th className="py-3 px-4">Users with Key</th>
                      <th className="py-3 px-4">Actually Using</th>
                      <th className="py-3 px-4">Setup Rate</th>
                      <th className="py-3 px-4">Activation Rate</th>
                      <th className="py-3 px-4">Total Calls</th>
                      <th className="py-3 px-4">Total Cost</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-300">
                    {adoptionData.providers.map((provider) => (
                      <tr key={provider.provider} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                        <td className="py-3 px-4 font-medium text-white">{provider.provider}</td>
                        <td className="py-3 px-4">{provider.usersWithKey}</td>
                        <td className="py-3 px-4">
                          <Badge variant="secondary" className="bg-blue-500/10 text-blue-400 hover:bg-blue-500/20">
                            {provider.usersActuallyUsing}
                          </Badge>
                        </td>
                        <td className="py-3 px-4">{provider.setupRate.toFixed(1)}%</td>
                        <td className="py-3 px-4 w-32">
                          <Progress value={provider.activationRate} className="h-2" />
                        </td>
                        <td className="py-3 px-4">{provider.totalCalls.toLocaleString()}</td>
                        <td className="py-3 px-4">${provider.totalCost.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Feature Usage */}
          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white">Feature Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-gray-400 border-b border-gray-800">
                    <tr>
                      <th className="py-3 px-4">Feature</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Users</th>
                      <th className="py-3 px-4">Adoption Rate</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-300">
                    {adoptionData.features.features.map((feature) => (
                      <tr key={feature.name} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                        <td className="py-3 px-4">
                          <div className="font-medium text-white">{feature.name}</div>
                          <div className="text-xs text-gray-500">{feature.description}</div>
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant="outline" className="border-gray-700 text-gray-400">
                            {feature.category}
                          </Badge>
                        </td>
                        <td className="py-3 px-4">{feature.users.toLocaleString()}</td>
                        <td className="py-3 px-4 w-48">
                          <div className="space-y-2">
                            <Progress value={feature.adoptionRate} className="h-2" />
                            <Badge className={getStatusColor(feature.status)}>
                              {feature.status.toUpperCase()}
                            </Badge>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Adoption Funnel */}
          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white">Adoption Funnel</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-gray-400 border-b border-gray-800">
                    <tr>
                      <th className="py-3 px-4">Stage</th>
                      <th className="py-3 px-4">Users</th>
                      <th className="py-3 px-4">Percentage</th>
                      <th className="py-3 px-4">Conversion</th>
                      <th className="py-3 px-4">Dropoff</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-300">
                    {adoptionData.funnel.map((stage) => (
                      <tr key={stage.stage} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                        <td className="py-3 px-4 font-medium text-white">{stage.stage}</td>
                        <td className="py-3 px-4">{stage.users.toLocaleString()}</td>
                        <td className="py-3 px-4 w-32">
                          <Progress value={stage.percentage} className="h-2" />
                        </td>
                        <td className="py-3 px-4">{stage.conversionFromPrevious.toFixed(1)}%</td>
                        <td className="py-3 px-4">
                          {stage.dropoff > 0 ? (
                            <Badge variant="destructive" className="bg-red-500/20 text-red-400 border-red-500/30">
                              -{stage.dropoff}
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="bg-green-500/20 text-green-400 border-green-500/30">
                              -
                            </Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* User Journey Tab */}
        <TabsContent value="journey" className="space-y-6">
          {/* Time to Value */}
          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white">Time to Value</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="p-4 bg-gray-800/50 rounded-lg">
                  <p className="text-sm text-gray-400">Avg Time to API Key</p>
                  <p className="text-2xl font-bold text-white">{journeyData.timeToValue.avgTimeToApiKey} hours</p>
                </div>
                <div className="p-4 bg-gray-800/50 rounded-lg">
                  <p className="text-sm text-gray-400">Avg Time to First Call</p>
                  <p className="text-2xl font-bold text-white">{journeyData.timeToValue.avgTimeToFirstCall} hours</p>
                </div>
                <div className="p-4 bg-gray-800/50 rounded-lg">
                  <p className="text-sm text-gray-400">Avg Time to Engagement</p>
                  <p className="text-2xl font-bold text-white">{journeyData.timeToValue.avgTimeToEngagement} days</p>
                </div>
              </div>

              <h4 className="text-lg font-medium text-white mb-4">Time to First Call Distribution</h4>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2 text-sm">
                    <span className="text-gray-300">Immediate (&lt;5 min)</span>
                    <span className="text-white font-medium">{journeyData.timeToValue.distribution.percentages.immediate.toFixed(1)}%</span>
                  </div>
                  <Progress value={journeyData.timeToValue.distribution.percentages.immediate} className="h-2 bg-gray-800" />
                </div>
                <div>
                  <div className="flex justify-between mb-2 text-sm">
                    <span className="text-gray-300">Same Day</span>
                    <span className="text-white font-medium">{journeyData.timeToValue.distribution.percentages.sameDay.toFixed(1)}%</span>
                  </div>
                  <Progress value={journeyData.timeToValue.distribution.percentages.sameDay} className="h-2 bg-gray-800" />
                </div>
                <div>
                  <div className="flex justify-between mb-2 text-sm">
                    <span className="text-gray-300">Within 3 Days</span>
                    <span className="text-white font-medium">{journeyData.timeToValue.distribution.percentages.within3Days.toFixed(1)}%</span>
                  </div>
                  <Progress value={journeyData.timeToValue.distribution.percentages.within3Days} className="h-2 bg-gray-800" />
                </div>
                <div>
                  <div className="flex justify-between mb-2 text-sm">
                    <span className="text-gray-300">Within 7 Days</span>
                    <span className="text-white font-medium">{journeyData.timeToValue.distribution.percentages.within7Days.toFixed(1)}%</span>
                  </div>
                  <Progress value={journeyData.timeToValue.distribution.percentages.within7Days} className="h-2 bg-gray-800" />
                </div>
                <div>
                  <div className="flex justify-between mb-2 text-sm">
                    <span className="text-red-400 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Never Activated</span>
                    <span className="text-white font-medium">{journeyData.timeToValue.distribution.percentages.never.toFixed(1)}%</span>
                  </div>
                  <Progress value={journeyData.timeToValue.distribution.percentages.never} className="h-2 bg-gray-800" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Onboarding Flow */}
          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white">Onboarding Flow</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-8 p-4 bg-gray-800/50 rounded-lg inline-block">
                <p className="text-sm text-gray-400">Onboarding Completion Rate</p>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <p className="text-2xl font-bold text-white">{journeyData.onboarding.completionRate}%</p>
                </div>
              </div>

              <div className="space-y-8 relative pl-4 border-l border-gray-800">
                {journeyData.onboarding.steps.map((step) => (
                  <div key={step.step} className="relative pl-6">
                    <div className={`absolute -left-[21px] top-0 w-4 h-4 rounded-full border-2 ${step.percentage >= 70 ? 'border-green-500 bg-green-500/20' :
                      step.percentage >= 40 ? 'border-blue-500 bg-blue-500/20' :
                        'border-red-500 bg-red-500/20'
                      }`} />
                    <div className="mb-2">
                      <h5 className="text-white font-medium">Step {step.step}: {step.name}</h5>
                    </div>
                    <Progress value={step.percentage} className="h-2 mb-2" />
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span>{step.users.toLocaleString()} users ({step.percentage.toFixed(1)}%)</span>
                      {step.dropoff > 0 && (
                        <Badge variant="destructive" className="h-5 text-[10px] px-1">
                          -{step.dropoff} dropoff
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Drop-off Points */}
          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <AlertTriangle className="w-5 h-5 text-red-500" /> Critical Drop-off Points
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-gray-400 border-b border-gray-800">
                    <tr>
                      <th className="py-3 px-4">Drop-off Point</th>
                      <th className="py-3 px-4">Severity</th>
                      <th className="py-3 px-4">Users Affected</th>
                      <th className="py-3 px-4">Percentage</th>
                      <th className="py-3 px-4">Recommendation</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-300">
                    {journeyData.dropoffs.map((dropoff) => (
                      <tr key={dropoff.dropoffPoint} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                        <td className="py-3 px-4 font-medium text-white">{dropoff.dropoffPoint}</td>
                        <td className="py-3 px-4">
                          <Badge className={getSeverityColor(dropoff.severity)}>
                            {dropoff.severity.toUpperCase()}
                          </Badge>
                        </td>
                        <td className="py-3 px-4">{dropoff.users.toLocaleString()}</td>
                        <td className="py-3 px-4">{dropoff.percentage.toFixed(1)}%</td>
                        <td className="py-3 px-4 text-gray-400 text-xs max-w-xs">{dropoff.recommendation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
