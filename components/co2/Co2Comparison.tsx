'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  Zap,
  Leaf,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  Check,
  X,
  DollarSign,
  Activity,
  TreePine,
  Award
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { getAIProviderLogo } from '@/components/ui/ai-logos';

interface ModelComparison {
  provider: string;
  model: string;
  co2Grams: number;
  energyKwh: number;
  cost: number;
  renewablePercent: number;
  queryCount?: number;
  recommendation?: string;
}

interface Co2ComparisonProps {
  models: string[];
  period?: 'day' | 'week' | 'month';
  highlightBest?: boolean;
  className?: string;
}

export function Co2Comparison({
  models,
  period = 'month',
  highlightBest = true,
  className = ''
}: Co2ComparisonProps) {
  const [comparisons, setComparisons] = useState<ModelComparison[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchComparisons = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/co2/compare?models=${models.join(',')}&period=${period}`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch comparison data');
      }

      const data = await response.json();
      setComparisons(data.models || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load comparison');
    } finally {
      setLoading(false);
    }
  }, [models, period]);

  useEffect(() => {
    if (models.length > 0) {
      fetchComparisons();
    }
  }, [models, fetchComparisons]);

  const formatCo2 = (grams: number) => {
    if (grams < 1) {
      return { value: (grams * 1000).toFixed(1), unit: 'mg' };
    } else if (grams < 1000) {
      return { value: grams.toFixed(1), unit: 'g' };
    } else {
      return { value: (grams / 1000).toFixed(2), unit: 'kg' };
    }
  };

  const getBestModel = () => {
    if (comparisons.length === 0) return null;
    return comparisons.reduce((best, current) =>
      current.co2Grams < best.co2Grams ? current : best
    );
  };

  const getWorstModel = () => {
    if (comparisons.length === 0) return null;
    return comparisons.reduce((worst, current) =>
      current.co2Grams > worst.co2Grams ? current : worst
    );
  };

  if (loading) {
    return (
      <div className={`bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700 p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-700 rounded w-48 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || comparisons.length === 0) {
    return (
      <div className={`bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700 p-6 ${className}`}>
        <div className="text-center text-gray-400">
          <AlertCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>{error || 'No comparison data available'}</p>
        </div>
      </div>
    );
  }

  const bestModel = getBestModel();
  const worstModel = getWorstModel();

  return (
    <div className={`bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700 p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-400" />
          <h3 className="text-lg font-semibold text-white">Model Comparison</h3>
        </div>
        <span className="text-sm text-gray-400 capitalize">{period} Period</span>
      </div>

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {comparisons.map((model, index) => {
          const isBest = bestModel && model.model === bestModel.model;
          const isWorst = worstModel && model.model === worstModel.model;
          const co2 = formatCo2(model.co2Grams);
          const ProviderLogo = getAIProviderLogo(model.provider);

          return (
            <div
              key={`${model.provider}-${model.model}`}
              className={`
                relative p-4 rounded-xl border transition-all duration-200
                ${isBest && highlightBest
                  ? 'bg-green-900/20 border-green-500/30 ring-2 ring-green-500'
                  : isWorst
                  ? 'bg-red-900/10 border-red-500/20'
                  : 'bg-gray-800/30 border-gray-700'}
                hover:scale-[1.02] hover:shadow-lg
              `}
            >
              {/* Best/Worst Badge */}
              {isBest && highlightBest && (
                <div className="absolute -top-2 -right-2">
                  <div className="bg-green-500 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                    <Award className="w-3 h-3" />
                    <span>Best</span>
                  </div>
                </div>
              )}

              {/* Provider & Model */}
              <div className="flex items-center gap-2 mb-3">
                {ProviderLogo && <span className="w-5 h-5">{ProviderLogo}</span>}
                <div className="flex-1">
                  <div className="text-xs text-gray-400">{model.provider}</div>
                  <div className="text-sm font-medium text-white truncate">
                    {model.model}
                  </div>
                </div>
              </div>

              {/* CO2 Emissions */}
              <div className="mb-3">
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-white">{co2.value}</span>
                  <span className="text-sm text-gray-400">{co2.unit} CO₂</span>
                </div>
                {model.queryCount && model.queryCount > 0 && (
                  <div className="text-xs text-gray-500">
                    from {model.queryCount} queries
                  </div>
                )}
              </div>

              {/* Metrics */}
              <div className="space-y-2 text-xs">
                {/* Energy */}
                <div className="flex items-center justify-between">
                  <span className="text-gray-400 flex items-center gap-1">
                    <Activity className="w-3 h-3" />
                    Energy
                  </span>
                  <span className="text-white">
                    {model.energyKwh < 1
                      ? `${(model.energyKwh * 1000).toFixed(1)}Wh`
                      : `${model.energyKwh.toFixed(2)}kWh`}
                  </span>
                </div>

                {/* Renewable Energy */}
                <div className="flex items-center justify-between">
                  <span className="text-gray-400 flex items-center gap-1">
                    <Leaf className="w-3 h-3" />
                    Renewable
                  </span>
                  <span className="text-white">{model.renewablePercent}%</span>
                </div>

                {/* Cost (if available) */}
                {model.cost !== undefined && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 flex items-center gap-1">
                      <DollarSign className="w-3 h-3" />
                      Cost
                    </span>
                    <span className="text-white">${model.cost.toFixed(3)}</span>
                  </div>
                )}
              </div>

              {/* Progress Bar for renewable energy */}
              <div className="mt-3">
                <Progress
                  value={model.renewablePercent}
                  className="h-1.5"
                />
              </div>

              {/* Comparison to best */}
              {!isBest && bestModel && (
                <div className="mt-3 pt-3 border-t border-gray-700">
                  <div className="text-xs text-gray-400">
                    {((model.co2Grams / bestModel.co2Grams - 1) * 100).toFixed(0)}% more than best
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Summary Recommendation */}
      {bestModel && worstModel && bestModel.model !== worstModel.model && (
        <div className="mt-6 p-4 bg-green-900/20 border border-green-500/30 rounded-xl">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <Leaf className="w-5 h-5 text-green-400" />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-medium text-green-400 mb-1">
                Recommendation
              </h4>
              <p className="text-sm text-gray-300">
                Switch from <span className="font-medium text-white">{worstModel.model}</span> to{' '}
                <span className="font-medium text-green-400">{bestModel.model}</span> to save{' '}
                <span className="font-bold text-green-400">
                  {formatCo2(worstModel.co2Grams - bestModel.co2Grams).value}
                  {formatCo2(worstModel.co2Grams - bestModel.co2Grams).unit}
                </span>{' '}
                CO₂ ({((1 - bestModel.co2Grams / worstModel.co2Grams) * 100).toFixed(0)}% reduction)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Equivalents */}
      <div className="mt-6 grid grid-cols-3 gap-4 text-center">
        <div className="p-3 bg-gray-800/30 rounded-lg">
          <TreePine className="w-5 h-5 text-green-400 mx-auto mb-1" />
          <div className="text-xs text-gray-400 mb-1">Trees Needed</div>
          <div className="text-sm font-medium text-white">
            {(comparisons.reduce((sum, m) => sum + m.co2Grams, 0) / 21770).toFixed(2)}
          </div>
        </div>
        <div className="p-3 bg-gray-800/30 rounded-lg">
          <Activity className="w-5 h-5 text-blue-400 mx-auto mb-1" />
          <div className="text-xs text-gray-400 mb-1">Total Energy</div>
          <div className="text-sm font-medium text-white">
            {comparisons.reduce((sum, m) => sum + m.energyKwh, 0).toFixed(2)} kWh
          </div>
        </div>
        <div className="p-3 bg-gray-800/30 rounded-lg">
          <Leaf className="w-5 h-5 text-green-400 mx-auto mb-1" />
          <div className="text-xs text-gray-400 mb-1">Avg Renewable</div>
          <div className="text-sm font-medium text-white">
            {(comparisons.reduce((sum, m) => sum + m.renewablePercent, 0) / comparisons.length).toFixed(0)}%
          </div>
        </div>
      </div>
    </div>
  );
}