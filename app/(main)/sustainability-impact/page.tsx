'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';
import {
  Leaf,
  TreePine,
  Car,
  Smartphone,
  Home,
  Globe,
  TrendingDown,
  Award,
  Sparkles,
  ArrowUpRight,
  Info,
  Calendar,
  Users,
  Zap,
  Target,
  TrendingUp
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Co2Widget } from '@/components/co2/Co2Widget';
import { Co2Chart } from '@/components/co2/Co2Chart';
import { Co2Comparison } from '@/components/co2/Co2Comparison';
import { Co2Leaderboard } from '@/components/co2/Co2Leaderboard';

interface Co2Stats {
  totalCo2SavedGrams: number;
  totalQueriesProcessed: number;
  totalTokensProcessed: number;
  avgCo2PerQuery: number;
  topModelsUsed: Array<{ model: string; queries: number; co2Saved: number }>;
  monthOverMonthChange: number;
}

export default function SustainabilityImpactPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<Co2Stats>({
    totalCo2SavedGrams: 0,
    totalQueriesProcessed: 0,
    totalTokensProcessed: 0,
    avgCo2PerQuery: 0,
    topModelsUsed: [],
    monthOverMonthChange: 0
  });
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'week' | 'month' | 'quarter' | 'year'>('month');

  useEffect(() => {
    loadStats();
  }, [period]);

  const loadStats = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API call
      // const response = await fetch(`/api/sustainability/stats?period=${period}`);
      // const data = await response.json();

      // Mock data for demonstration
      setStats({
        totalCo2SavedGrams: 42350, // 42.35 kg
        totalQueriesProcessed: 8547,
        totalTokensProcessed: 15420000,
        avgCo2PerQuery: 4.95,
        topModelsUsed: [
          { model: 'claude-haiku', queries: 3200, co2Saved: 18500 },
          { model: 'gpt-4o-mini', queries: 2800, co2Saved: 15200 },
          { model: 'gemini-flash', queries: 1500, co2Saved: 6800 }
        ],
        monthOverMonthChange: 23.5
      });
    } catch (error) {
      console.error('Failed to load sustainability stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCo2 = (grams: number) => {
    if (grams < 1000) {
      return { value: grams.toFixed(0), unit: 'g' };
    } else if (grams < 1000000) {
      return { value: (grams / 1000).toFixed(2), unit: 'kg' };
    } else {
      return { value: (grams / 1000000).toFixed(2), unit: 't' };
    }
  };

  const co2Display = formatCo2(stats.totalCo2SavedGrams);

  // Calculate equivalents
  const kmDriving = (stats.totalCo2SavedGrams / 120).toFixed(0);
  const treesYearly = (stats.totalCo2SavedGrams / 21770).toFixed(1);
  const phoneCharges = (stats.totalCo2SavedGrams / 8).toFixed(0);
  const homeDays = (stats.totalCo2SavedGrams / 12850).toFixed(1); // ~12.85kg CO2 per day for average US home

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-950 to-gray-900 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-8">
            <div className="h-12 bg-gray-100 dark:bg-gray-800 rounded w-96"></div>
            <div className="h-64 bg-gray-100 dark:bg-gray-800 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 to-gray-900 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
              <Globe className="w-10 h-10 text-emerald-400" />
              Environmental Impact Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Track your organization's contribution to a sustainable AI future
            </p>
          </div>

          <div className="flex gap-2">
            {(['week', 'month', 'quarter', 'year'] as const).map((p) => (
              <Button
                key={p}
                variant={period === p ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPeriod(p)}
                className={period === p ? 'bg-emerald-500 hover:bg-emerald-600' : ''}
              >
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {/* Hero Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-emerald-900/40 to-green-900/30 border border-emerald-500/30 rounded-2xl p-8 text-center"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Leaf className="w-12 h-12 text-emerald-400" />
            <div>
              <h2 className="text-5xl font-bold text-gray-900 dark:text-white">
                {co2Display.value}
                <span className="text-3xl text-gray-300 ml-2">{co2Display.unit}</span>
              </h2>
              <p className="text-xl text-emerald-300 mt-1">
                Total CO₂ Saved This {period.charAt(0).toUpperCase() + period.slice(1)}
              </p>
            </div>
          </div>

          <p className="text-gray-300 max-w-2xl mx-auto mb-4">
            By using AI Cost Guardian's intelligent model selection instead of always using GPT-4,
            your organization has made a significant environmental impact.
          </p>

          {stats.monthOverMonthChange > 0 && (
            <div className="flex items-center justify-center gap-2 text-emerald-400">
              <TrendingDown className="w-5 h-5" />
              <span className="text-lg font-medium">
                {stats.monthOverMonthChange}% improvement from last period
              </span>
            </div>
          )}
        </motion.div>

        {/* Real-World Impact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <ImpactCard
            icon={<Car className="w-8 h-8" />}
            iconColor="text-blue-400"
            bgColor="from-blue-900/30 to-blue-900/10"
            borderColor="border-blue-500/30"
            title="Car Travel Eliminated"
            value={kmDriving}
            unit="kilometers"
            description="of driving emissions avoided"
          />

          <ImpactCard
            icon={<TreePine className="w-8 h-8" />}
            iconColor="text-green-400"
            bgColor="from-green-900/30 to-green-900/10"
            borderColor="border-green-500/30"
            title="Trees Planted Equivalent"
            value={treesYearly}
            unit="trees"
            description="for one year of CO₂ absorption"
          />

          <ImpactCard
            icon={<Smartphone className="w-8 h-8" />}
            iconColor="text-purple-400"
            bgColor="from-purple-900/30 to-purple-900/10"
            borderColor="border-purple-500/30"
            title="Phone Charges"
            value={phoneCharges}
            unit="charges"
            description="worth of energy saved"
          />

          <ImpactCard
            icon={<Home className="w-8 h-8" />}
            iconColor="text-orange-400"
            bgColor="from-orange-900/30 to-orange-900/10"
            borderColor="border-orange-500/30"
            title="Home Power"
            value={homeDays}
            unit="days"
            description="of average US home electricity"
          />
        </div>

        {/* How It Works Section */}
        <Card className="p-6 bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border border-gray-200 dark:border-gray-700">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-emerald-500/10 rounded-xl">
              <Info className="w-6 h-6 text-emerald-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-white mb-3">
                How You're Making an Impact
              </h3>
              <div className="prose prose-invert max-w-none text-gray-700 dark:text-gray-300">
                <p className="mb-3">
                  Every AI query has a carbon footprint. Different models consume different amounts of energy,
                  and that energy comes from data centers with varying carbon intensities.
                </p>
                <p className="mb-3">
                  <strong className="text-white">Our intelligent model selection</strong> analyzes each query
                  and automatically selects the most efficient model that meets your needs. For example:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong className="text-emerald-400">Simple questions</strong> use Claude Haiku or GPT-4o Mini
                    instead of GPT-4, saving an average of <strong>2.3g CO₂</strong> per query
                  </li>
                  <li>
                    <strong className="text-emerald-400">Complex analysis</strong> might use GPT-4, but we ensure
                    it's only when the quality difference justifies the environmental cost
                  </li>
                  <li>
                    <strong className="text-emerald-400">Code generation</strong> balances performance needs with
                    environmental impact using models like Claude Sonnet
                  </li>
                </ul>
                <p className="mt-3">
                  Across your organization's <strong className="text-white">{stats.totalQueriesProcessed.toLocaleString()}</strong> queries
                  this {period}, these intelligent choices have added up to save <strong className="text-emerald-400">{co2Display.value}{co2Display.unit}</strong> of CO₂
                  compared to using GPT-4 for everything.
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Top Eco-Friendly Models */}
        <Card className="p-6 bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-6 h-6 text-yellow-400" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
              Your Top Eco-Friendly Models This {period.charAt(0).toUpperCase() + period.slice(1)}
            </h3>
          </div>

          <div className="space-y-4">
            {stats.topModelsUsed.map((model, index) => {
              const modelCo2 = formatCo2(model.co2Saved);
              const percentage = (model.queries / stats.totalQueriesProcessed) * 100;

              return (
                <div
                  key={model.model}
                  className="flex items-center gap-4 p-4 bg-gray-800/30 rounded-xl hover:bg-gray-800/50 transition-all"
                >
                  <div className="flex items-center justify-center w-12 h-12 bg-emerald-500/10 rounded-xl text-emerald-400 font-bold text-xl">
                    #{index + 1}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-white font-medium">{model.model}</h4>
                      <div className="text-right">
                        <div className="text-emerald-400 font-bold">
                          {modelCo2.value}{modelCo2.unit} CO₂ saved
                        </div>
                        <div className="text-xs text-gray-400">
                          {model.queries.toLocaleString()} queries • {percentage.toFixed(1)}% of total
                        </div>
                      </div>
                    </div>

                    <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 1, delay: index * 0.1 }}
                        className="h-full bg-gradient-to-r from-emerald-500 to-green-400"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Organization Stats Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-6 bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-blue-500/10 rounded-xl">
                <Zap className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <h3 className="text-gray-400 text-sm">Total Queries</h3>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.totalQueriesProcessed.toLocaleString()}
                </p>
              </div>
            </div>
            <p className="text-xs text-gray-400">
              Optimized for efficiency and sustainability
            </p>
          </Card>

          <Card className="p-6 bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-purple-500/10 rounded-xl">
                <Target className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <h3 className="text-gray-400 text-sm">Avg CO₂ per Query</h3>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.avgCo2PerQuery.toFixed(2)}g
                </p>
              </div>
            </div>
            <p className="text-xs text-gray-400">
              {((1 - stats.avgCo2PerQuery / 7.2) * 100).toFixed(0)}% lower than GPT-4 baseline
            </p>
          </Card>

          <Card className="p-6 bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-emerald-500/10 rounded-xl">
                <TrendingDown className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-gray-400 text-sm">Emissions Reduced</h3>
                <p className="text-2xl font-bold text-emerald-400">
                  {((stats.totalCo2SavedGrams / (stats.totalCo2SavedGrams + stats.totalQueriesProcessed * stats.avgCo2PerQuery)) * 100).toFixed(0)}%
                </p>
              </div>
            </div>
            <p className="text-xs text-gray-400">
              vs. using only high-emission models
            </p>
          </Card>
        </div>

        {/* Call to Action */}
        <Card className="p-6 bg-gradient-to-r from-emerald-900/40 to-green-900/30 border border-emerald-500/30">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-emerald-500/20 rounded-xl">
              <Sparkles className="w-6 h-6 text-emerald-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-white mb-2">
                Keep Up the Great Work!
              </h3>
              <p className="text-gray-300 mb-4">
                Your team's commitment to sustainable AI usage is making a real difference.
                Share these achievements with your organization and inspire others to join the effort.
              </p>
              <div className="flex gap-3">
                <Button className="bg-emerald-500 hover:bg-emerald-600 text-gray-900 dark:text-white">
                  <Award className="w-4 h-4 mr-2" />
                  Download Impact Report
                </Button>
                <Button variant="outline" className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10">
                  Share Achievement
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

// Impact Card Component
function ImpactCard({
  icon,
  iconColor,
  bgColor,
  borderColor,
  title,
  value,
  unit,
  description
}: {
  icon: React.ReactNode;
  iconColor: string;
  bgColor: string;
  borderColor: string;
  title: string;
  value: string;
  unit: string;
  description: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className={`p-6 rounded-2xl bg-gradient-to-br ${bgColor} border ${borderColor} backdrop-blur-xl`}
    >
      <div className={`${iconColor} mb-3`}>
        {icon}
      </div>
      <h3 className="text-gray-400 text-sm mb-2">{title}</h3>
      <div className="flex items-baseline gap-2 mb-1">
        <span className="text-3xl font-bold text-gray-900 dark:text-white">{value}</span>
        <span className="text-gray-400 text-sm">{unit}</span>
      </div>
      <p className="text-xs text-gray-500">{description}</p>
    </motion.div>
  );
}
