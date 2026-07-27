'use client';

import React from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Leaf, TrendingDown, TrendingUp, Activity } from 'lucide-react';
import { Co2Trend } from '@/lib/types/co2.types';

interface Co2ChartProps {
  data: Co2Trend[] | any[];
  chartType?: 'line' | 'bar' | 'area' | 'pie';
  showBaseline?: boolean;
  compareModels?: string[];
  height?: number;
  className?: string;
}

export function Co2Chart({
  data,
  chartType = 'line',
  showBaseline = false,
  compareModels,
  height = 300,
  className = ''
}: Co2ChartProps) {
  // Format data for charts
  const formatData = () => {
    if (!data || data.length === 0) return [];

    // If it's trend data, format dates
    if (data[0].date) {
      return data.map(item => ({
        ...item,
        date: new Date(item.date).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric'
        }),
        co2: parseFloat(item.co2Grams?.toFixed(2) || '0'),
        energy: parseFloat(item.energyKwh?.toFixed(3) || '0')
      }));
    }
    return data;
  };

  const chartData = formatData();

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-900/95 backdrop-blur-xl border border-gray-700 rounded-lg p-3 shadow-xl">
          <p className="text-white text-sm font-medium mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2 text-xs">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-gray-400">{entry.name}:</span>
              <span className="text-white font-medium">
                {entry.name === 'CO₂' ? `${entry.value}g` :
                 entry.name === 'Energy' ? `${entry.value}kWh` :
                 entry.value}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  // Colors for different data series
  const colors = {
    co2: '#10b981', // green-500
    energy: '#3b82f6', // blue-500
    baseline: '#f59e0b', // amber-500
    saved: '#22c55e' // green-400
  };

  const pieColors = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444'];

  // Render different chart types
  const renderChart = () => {
    switch (chartType) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis
                dataKey="date"
                stroke="#9ca3af"
                style={{ fontSize: '12px' }}
              />
              <YAxis
                stroke="#9ca3af"
                style={{ fontSize: '12px' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: '12px' }}
                iconType="circle"
              />
              <Bar
                dataKey="co2"
                name="CO₂"
                fill={colors.co2}
                radius={[4, 4, 0, 0]}
              />
              {showBaseline && (
                <Bar
                  dataKey="baseline"
                  name="Baseline"
                  fill={colors.baseline}
                  radius={[4, 4, 0, 0]}
                />
              )}
            </BarChart>
          </ResponsiveContainer>
        );

      case 'area':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorCo2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={colors.co2} stopOpacity={0.8}/>
                  <stop offset="95%" stopColor={colors.co2} stopOpacity={0.1}/>
                </linearGradient>
                <linearGradient id="colorEnergy" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={colors.energy} stopOpacity={0.8}/>
                  <stop offset="95%" stopColor={colors.energy} stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis
                dataKey="date"
                stroke="#9ca3af"
                style={{ fontSize: '12px' }}
              />
              <YAxis
                stroke="#9ca3af"
                style={{ fontSize: '12px' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: '12px' }}
                iconType="circle"
              />
              <Area
                type="monotone"
                dataKey="co2"
                name="CO₂"
                stroke={colors.co2}
                fillOpacity={1}
                fill="url(#colorCo2)"
              />
              <Area
                type="monotone"
                dataKey="energy"
                name="Energy"
                stroke={colors.energy}
                fillOpacity={1}
                fill="url(#colorEnergy)"
              />
            </AreaChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        );

      case 'line':
      default:
        return (
          <ResponsiveContainer width="100%" height={height}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis
                dataKey="date"
                stroke="#9ca3af"
                style={{ fontSize: '12px' }}
              />
              <YAxis
                stroke="#9ca3af"
                style={{ fontSize: '12px' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: '12px' }}
                iconType="circle"
              />
              <Line
                type="monotone"
                dataKey="co2"
                name="CO₂"
                stroke={colors.co2}
                strokeWidth={2}
                dot={{ fill: colors.co2, r: 4 }}
                activeDot={{ r: 6 }}
              />
              {chartData[0]?.energy !== undefined && (
                <Line
                  type="monotone"
                  dataKey="energy"
                  name="Energy"
                  stroke={colors.energy}
                  strokeWidth={2}
                  dot={{ fill: colors.energy, r: 4 }}
                  activeDot={{ r: 6 }}
                />
              )}
              {showBaseline && (
                <Line
                  type="monotone"
                  dataKey="baseline"
                  name="Baseline"
                  stroke={colors.baseline}
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        );
    }
  };

  if (!data || data.length === 0) {
    return (
      <div className={`bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700 p-6 flex items-center justify-center ${className}`} style={{ height }}>
        <div className="text-center text-gray-400">
          <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>No CO₂ data available</p>
        </div>
      </div>
    );
  }

  // Calculate trend
  const trend = chartData.length > 1
    ? chartData[chartData.length - 1].co2 > chartData[0].co2 ? 'up' : 'down'
    : 'neutral';

  return (
    <div className={`bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700 p-6 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Leaf className="w-5 h-5 text-green-400" />
          <h3 className="text-lg font-semibold text-white">CO₂ Emissions Trend</h3>
        </div>
        <div className="flex items-center gap-2">
          {trend === 'up' ? (
            <div className="flex items-center gap-1 text-red-400 text-sm">
              <TrendingUp className="w-4 h-4" />
              <span>Increasing</span>
            </div>
          ) : trend === 'down' ? (
            <div className="flex items-center gap-1 text-green-400 text-sm">
              <TrendingDown className="w-4 h-4" />
              <span>Decreasing</span>
            </div>
          ) : null}
        </div>
      </div>

      {renderChart()}

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-700">
        <div className="text-center">
          <div className="text-2xl font-bold text-white">
            {chartData.reduce((sum, d) => sum + (d.co2 || 0), 0).toFixed(1)}g
          </div>
          <div className="text-xs text-gray-400">Total CO₂</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-white">
            {(chartData.reduce((sum, d) => sum + (d.co2 || 0), 0) / chartData.length).toFixed(1)}g
          </div>
          <div className="text-xs text-gray-400">Average</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-white">
            {chartData.length}
          </div>
          <div className="text-xs text-gray-400">Data Points</div>
        </div>
      </div>
    </div>
  );
}