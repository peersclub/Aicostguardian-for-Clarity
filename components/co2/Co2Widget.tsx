'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Leaf, TrendingDown, TrendingUp, TreePine, Car, Smartphone, Activity } from 'lucide-react';
import { Co2Stats } from '@/lib/types/co2.types';

interface Co2WidgetProps {
  level: 'user' | 'organization';
  entityId: string;
  period?: 'daily' | 'weekly' | 'monthly';
  className?: string;
}

export function Co2Widget({
  level,
  entityId,
  period = 'monthly',
  className = ''
}: Co2WidgetProps) {
  const [stats, setStats] = useState<Co2Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCo2Stats = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/co2?level=${level}&id=${entityId}&period=${period}`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch CO2 stats');
      }

      const data = await response.json();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load CO2 data');
    } finally {
      setLoading(false);
    }
  }, [level, entityId, period]);

  useEffect(() => {
    fetchCo2Stats();
  }, [fetchCo2Stats]);

  const formatCo2 = (grams: number) => {
    if (grams < 1000) {
      return { value: grams.toFixed(1), unit: 'g' };
    } else if (grams < 1000000) {
      return { value: (grams / 1000).toFixed(2), unit: 'kg' };
    } else {
      return { value: (grams / 1000000).toFixed(2), unit: 't' };
    }
  };

  const formatEnergy = (kwh: number) => {
    if (kwh < 1) {
      return { value: (kwh * 1000).toFixed(1), unit: 'Wh' };
    } else if (kwh < 1000) {
      return { value: kwh.toFixed(2), unit: 'kWh' };
    } else {
      return { value: (kwh / 1000).toFixed(2), unit: 'MWh' };
    }
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-200 dark:border-gray-700 p-6 animate-pulse">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32 mb-4"></div>
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-48 mb-2"></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-64"></div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="text-red-500 dark:text-red-400 text-sm">{error || 'No data available'}</div>
      </div>
    );
  }

  const co2 = formatCo2(stats.totalCo2Grams);
  const energy = formatEnergy(stats.totalEnergyKwh);
  const saved = formatCo2(stats.co2SavedGrams);

  // Determine if emissions are trending up or down (mock for now)
  const trend = stats.co2SavedGrams > 0 ? 'down' : 'up';
  const trendPercentage = stats.co2SavedGrams > 0
    ? ((stats.co2SavedGrams / (stats.totalCo2Grams + stats.co2SavedGrams)) * 100).toFixed(1)
    : '0';

  // Base styling - can be overridden by className prop
  const baseStyles = className.includes('border-0')
    ? 'bg-card rounded-2xl p-6'
    : 'bg-card rounded-2xl border border-border p-6 shadow-sm';

  return (
    <div className={`${baseStyles} ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Leaf className="w-5 h-5 text-green-600 dark:text-green-400" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Carbon Footprint</h3>
        </div>
        <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">{period}</span>
      </div>

      {/* Main CO2 Display */}
      <div className="mb-6">
        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-3xl font-bold text-gray-900 dark:text-white">{co2.value}</span>
          <span className="text-lg text-gray-600 dark:text-gray-400">{co2.unit} CO₂</span>
          {trend === 'down' ? (
            <div className="flex items-center gap-1 text-green-400 text-sm">
              <TrendingDown className="w-4 h-4" />
              <span>{trendPercentage}%</span>
            </div>
          ) : trend === 'up' ? (
            <div className="flex items-center gap-1 text-red-600 dark:text-red-400 text-sm">
              <TrendingUp className="w-4 h-4" />
              <span>{trendPercentage}%</span>
            </div>
          ) : null}
        </div>

        <div className="text-sm text-gray-500 dark:text-gray-400">
          {stats.queryCount} queries • {stats.tokenCount.toLocaleString()} tokens
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
            <Activity className="w-4 h-4" />
            <span className="text-xs">Energy Used</span>
          </div>
          <div className="text-gray-900 dark:text-white font-medium">
            {energy.value} {energy.unit}
          </div>
        </div>

        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
            <Leaf className="w-4 h-4" />
            <span className="text-xs">CO₂ Saved</span>
          </div>
          <div className="text-green-600 dark:text-green-400 font-medium">
            {saved.value} {saved.unit}
          </div>
        </div>
      </div>

      {/* Equivalents */}
      {stats.equivalents && (
        <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">Environmental Impact</div>
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <TreePine className="w-4 h-4 text-green-600 dark:text-green-400" />
              <span className="text-gray-700 dark:text-gray-300">
                {stats.equivalents.trees.toFixed(1)} tree days
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Car className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span className="text-gray-700 dark:text-gray-300">
                {stats.equivalents.kmDriving.toFixed(1)}km
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span className="text-gray-700 dark:text-gray-300">
                {stats.equivalents.phoneCharges.toFixed(0)}×
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Provider Breakdown */}
      {stats.providerBreakdown && Object.keys(stats.providerBreakdown).length > 0 && (
        <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">By Provider</div>
          <div className="space-y-2">
            {Object.entries(stats.providerBreakdown)
              .sort(([, a], [, b]) => b - a)
              .slice(0, 3)
              .map(([provider, co2Grams]) => {
                const percentage = (co2Grams / stats.totalCo2Grams) * 100;
                return (
                  <div key={provider} className="flex items-center justify-between">
                    <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">{provider}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-green-500 to-green-400"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-400 w-12 text-right">
                        {percentage.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}