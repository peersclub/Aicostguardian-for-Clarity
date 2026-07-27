/**
 * Centralized Chart Configuration for AI Cost Guardian
 *
 * This file provides consistent, accessible chart styling across the application.
 * All charts should use these configurations to ensure labels are always visible.
 */

// Chart color palette matching glass morphism design
export const CHART_COLORS = {
  // AI Provider colors
  providers: {
    openai: '#10B981',      // green-500
    anthropic: '#8B5CF6',   // purple-500
    google: '#F59E0B',      // amber-500
    grok: '#EF4444',        // red-500
    perplexity: '#06B6D4',  // cyan-500
    cohere: '#F97316',      // orange-500
    mistral: '#EC4899',     // pink-500
    other: '#6B7280',       // gray-500
  },

  // Chart element colors
  grid: '#374151',          // gray-700
  axisStroke: '#9CA3AF',    // gray-400
  axisText: '#D1D5DB',      // gray-300 - IMPORTANT: lighter for visibility
  background: '#1F2937',    // gray-800
  tooltip: {
    bg: '#111827',          // gray-900
    border: '#374151',      // gray-700
    text: '#F3F4F6',        // gray-100
  }
}

// Standard axis configuration with visible labels
export const getAxisConfig = () => ({
  stroke: CHART_COLORS.axisStroke,
  tick: {
    fill: CHART_COLORS.axisText,  // Ensures tick labels are visible
    fontSize: 12,
    fontFamily: 'Inter, system-ui, sans-serif'
  },
  tickLine: {
    stroke: CHART_COLORS.axisStroke
  },
  axisLine: {
    stroke: CHART_COLORS.axisStroke
  },
})

// XAxis configuration
export const xAxisConfig = (dataKey: string = 'date', tickFormatter?: (value: any) => string) => ({
  dataKey,
  ...getAxisConfig(),
  tickFormatter,
  height: 50,
})

// YAxis configuration
export const yAxisConfig = (tickFormatter?: (value: any) => string) => ({
  ...getAxisConfig(),
  tickFormatter,
  width: 60,
})

// CartesianGrid configuration
export const cartesianGridConfig = {
  strokeDasharray: '3 3',
  stroke: CHART_COLORS.grid,
  strokeOpacity: 0.5,
}

// Tooltip configuration
export const tooltipConfig = {
  contentStyle: {
    backgroundColor: CHART_COLORS.tooltip.bg,
    border: `1px solid ${CHART_COLORS.tooltip.border}`,
    borderRadius: '0.5rem',
    padding: '1rem',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)',
  },
  itemStyle: {
    color: CHART_COLORS.tooltip.text,
    fontSize: '0.875rem',
  },
  labelStyle: {
    color: CHART_COLORS.tooltip.text,
    fontWeight: 600,
    marginBottom: '0.5rem',
  },
  cursor: {
    fill: 'rgba(99, 102, 241, 0.1)' // indigo-500 with opacity
  },
}

// Legend configuration
export const legendConfig = {
  wrapperStyle: {
    paddingTop: '1rem',
  },
  iconType: 'circle' as const,
  iconSize: 8,
  formatter: (value: string) => (
    `<span style="color: ${CHART_COLORS.axisText}; font-size: 0.875rem;">${value}</span>`
  ),
}

// Common formatters
export const formatters = {
  currency: (value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`
    if (value >= 1000) return `$${(value / 1000).toFixed(1)}K`
    return `$${value.toFixed(2)}`
  },

  percentage: (value: number) => `${value.toFixed(1)}%`,

  number: (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`
    return value.toLocaleString()
  },

  date: (dateStr: string | Date) => {
    const date = dateStr instanceof Date ? dateStr : new Date(dateStr)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  },

  dateTime: (dateStr: string | Date) => {
    const date = dateStr instanceof Date ? dateStr : new Date(dateStr)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  },
}

// Gradient definitions for common chart types
export const gradientDefs = {
  historical: (
    <linearGradient id="historicalGradient" x1="0" y1="0" x2="0" y2="1">
      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
    </linearGradient>
  ),
  predicted: (
    <linearGradient id="predictedGradient" x1="0" y1="0" x2="0" y2="1">
      <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
    </linearGradient>
  ),
  confidence: (
    <linearGradient id="confidenceGradient" x1="0" y1="0" x2="0" y2="1">
      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.1} />
      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
    </linearGradient>
  ),
}

/**
 * Usage Example:
 *
 * import { xAxisConfig, yAxisConfig, cartesianGridConfig, formatters } from '@/lib/chart-config'
 *
 * <AreaChart data={chartData}>
 *   <CartesianGrid {...cartesianGridConfig} />
 *   <XAxis {...xAxisConfig('date', formatters.date)} />
 *   <YAxis {...yAxisConfig(formatters.currency)} />
 *   <Tooltip {...tooltipConfig} />
 * </AreaChart>
 */
