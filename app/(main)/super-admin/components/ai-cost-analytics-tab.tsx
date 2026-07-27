'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  DollarSign, Activity, AlertTriangle, TrendingUp, TrendingDown,
  Zap, Cpu, BarChart3, Target, AlertCircle, CheckCircle2, XCircle
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  LineChart, Line, PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

interface AICostData {
  totalAICost: number
  totalTokens: number
  totalRequests: number
  avgCostPerRequest: number
  providerBreakdown: Array<{
    provider: string
    displayName: string
    totalCost: number
    percentage: number
    totalTokens: number
    requestCount: number
    avgCostPerRequest: number
    uniqueOrgs: number
    topModels: Array<{
      model: string
      cost: number
      percentage: number
      requests: number
    }>
  }>
  costTrend: Array<{
    date: string
    cost: number
    requests: number
  }>
  topSpendingOrgs: Array<{
    id: string
    name: string
    domain: string
    subscription: string
    aiCostThisMonth: number
    percentageOfTotal: number
    primaryProvider: string
    requestCount: number
    avgCostPerRequest: number
    trend: string
    trendPercentage: number
    isAnomaly: boolean
    lastActivity: string
  }>
  anomalies: Array<{
    organizationId: string
    organizationName: string
    currentCost: number
    averageCost: number
    deviation: number
    severity: string
    detectedAt: string
    possibleCauses: string[]
  }>
  modelEfficiency: Array<{
    model: string
    totalCost: number
    totalRequests: number
    avgCostPerRequest: number
    avgTokensPerRequest: number
    costPerToken: number
    efficiency: string
  }>
}

const PROVIDER_COLORS: Record<string, string> = {
  openai: '#10b981',
  anthropic: '#f59e0b',
  google: '#3b82f6',
  grok: '#8b5cf6',
  perplexity: '#ec4899',
  cohere: '#06b6d4',
  mistral: '#f97316'
}

const SEVERITY_CONFIG = {
  critical: { color: 'bg-red-500/20 text-red-300 border-red-500/30', icon: XCircle },
  high: { color: 'bg-orange-500/20 text-orange-300 border-orange-500/30', icon: AlertTriangle },
  medium: { color: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30', icon: AlertCircle },
  low: { color: 'bg-blue-500/20 text-blue-300 border-blue-500/30', icon: Activity }
}

const EFFICIENCY_CONFIG = {
  expensive: { color: 'text-red-400', label: 'Expensive' },
  moderate: { color: 'text-yellow-400', label: 'Moderate' },
  optimal: { color: 'text-green-400', label: 'Optimal' }
}

export default function AICostAnalyticsTab() {
  const [data, setData] = useState<AICostData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null)

  useEffect(() => {
    fetchAICostData()
  }, [])

  const fetchAICostData = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/super-admin/analytics/ai-costs')
      if (!res.ok) throw new Error('Failed to fetch AI cost data')
      const costData = await res.json()
      setData(costData)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Activity className="w-12 h-12 text-indigo-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading AI cost analytics...</p>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-6">
        <p className="text-red-400">Error loading AI cost data: {error}</p>
      </div>
    )
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount)
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num)
  }

  return (
    <div className="space-y-6">
      {/* Anomaly Alert Banner */}
      {data.anomalies.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-500/10 border border-red-500/30 rounded-lg p-4"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-red-300 font-semibold mb-1">
                {data.anomalies.length} Cost Anomal{data.anomalies.length === 1 ? 'y' : 'ies'} Detected
              </h3>
              <p className="text-red-300/80 text-sm">
                Organizations with unusual spending patterns detected. Review below for details.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total AI Spend */}
        <Card className="bg-gray-900/50 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-400">Total AI Spend</p>
              <DollarSign className="w-5 h-5 text-green-400" />
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold text-white">{formatCurrency(data.totalAICost)}</p>
              <p className="text-sm text-gray-500">This month</p>
            </div>
          </CardContent>
        </Card>

        {/* Total Requests */}
        <Card className="bg-gray-900/50 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-400">Total Requests</p>
              <Activity className="w-5 h-5 text-blue-400" />
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold text-white">{formatNumber(data.totalRequests)}</p>
              <p className="text-sm text-gray-500">API calls</p>
            </div>
          </CardContent>
        </Card>

        {/* Avg Cost per Request */}
        <Card className="bg-gray-900/50 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-400">Avg Cost/Request</p>
              <Target className="w-5 h-5 text-purple-400" />
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold text-white">${data.avgCostPerRequest.toFixed(4)}</p>
              <p className="text-sm text-gray-500">Per API call</p>
            </div>
          </CardContent>
        </Card>

        {/* Total Tokens */}
        <Card className="bg-gray-900/50 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-400">Total Tokens</p>
              <Cpu className="w-5 h-5 text-yellow-400" />
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold text-white">
                {(data.totalTokens / 1000000).toFixed(1)}M
              </p>
              <p className="text-sm text-gray-500">Processed</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Provider Breakdown Pie Chart */}
        <Card className="bg-gray-900/50 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">Cost by Provider</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={data.providerBreakdown}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.percentage.toFixed(1)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="totalCost"
                >
                  {data.providerBreakdown.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={PROVIDER_COLORS[entry.provider] || '#6b7280'}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                  formatter={(value: any) => formatCurrency(value)}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Provider Legend */}
            <div className="mt-4 space-y-2">
              {data.providerBreakdown.map(provider => (
                <div key={provider.provider} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: PROVIDER_COLORS[provider.provider] || '#6b7280' }}
                    />
                    <span className="text-gray-300">{provider.displayName}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-gray-400">{formatNumber(provider.requestCount)} reqs</span>
                    <span className="text-white font-medium">{formatCurrency(provider.totalCost)}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Cost Trend Chart */}
        <Card className="bg-gray-900/50 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">Daily Cost Trend (Last 30 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data.costTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis
                  dataKey="date"
                  stroke="#9ca3af"
                  style={{ fontSize: '12px' }}
                  tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                />
                <YAxis
                  stroke="#9ca3af"
                  style={{ fontSize: '12px' }}
                  tickFormatter={(value) => `$${value.toFixed(0)}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                  formatter={(value: any, name) => [
                    name === 'cost' ? formatCurrency(value) : formatNumber(value),
                    name === 'cost' ? 'Cost' : 'Requests'
                  ]}
                  labelFormatter={(label) => new Date(label).toLocaleDateString()}
                />
                <Line
                  type="monotone"
                  dataKey="cost"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ fill: '#10b981', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Anomalies Panel */}
      {data.anomalies.length > 0 && (
        <Card className="bg-gray-900/50 border-gray-800">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              <CardTitle className="text-white">Cost Anomalies Requiring Attention</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {data.anomalies.map((anomaly, index) => {
                const severityConfig = SEVERITY_CONFIG[anomaly.severity as keyof typeof SEVERITY_CONFIG]
                const Icon = severityConfig.icon

                return (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border ${severityConfig.color}`}
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <h4 className="font-semibold mb-1">{anomaly.organizationName}</h4>
                        <p className="text-sm opacity-80 mb-2">
                          {anomaly.deviation.toFixed(0)}% above platform average
                        </p>
                      </div>
                      <Badge className={severityConfig.color}>
                        {anomaly.severity.toUpperCase()}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-3 text-sm">
                      <div>
                        <p className="opacity-70">Current Cost</p>
                        <p className="font-semibold">{formatCurrency(anomaly.currentCost)}</p>
                      </div>
                      <div>
                        <p className="opacity-70">Platform Avg</p>
                        <p className="font-semibold">{formatCurrency(anomaly.averageCost)}</p>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs opacity-70 font-medium">Possible Causes:</p>
                      <ul className="text-xs space-y-1">
                        {anomaly.possibleCauses.map((cause, i) => (
                          <li key={i} className="opacity-80">• {cause}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top Spending Organizations */}
      <Card className="bg-gray-900/50 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">Top Spending Organizations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left p-3 text-sm font-medium text-gray-400">Organization</th>
                  <th className="text-left p-3 text-sm font-medium text-gray-400">Provider</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-400">AI Cost</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-400">% of Total</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-400">Requests</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-400">Trend</th>
                  <th className="text-center p-3 text-sm font-medium text-gray-400">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.topSpendingOrgs.map((org, index) => (
                  <tr
                    key={org.id}
                    className={`border-b border-gray-800 hover:bg-gray-800/50 ${
                      org.isAnomaly ? 'bg-red-500/5' : ''
                    }`}
                  >
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500 text-sm">#{index + 1}</span>
                        <div>
                          <p className="text-white font-medium">{org.name}</p>
                          <p className="text-xs text-gray-500">{org.domain}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <Badge variant="outline" className="border-gray-700">
                        {org.primaryProvider}
                      </Badge>
                    </td>
                    <td className="p-3 text-right">
                      <p className="text-white font-medium">{formatCurrency(org.aiCostThisMonth)}</p>
                    </td>
                    <td className="p-3 text-right text-gray-400">
                      {org.percentageOfTotal.toFixed(1)}%
                    </td>
                    <td className="p-3 text-right text-gray-400">
                      {formatNumber(org.requestCount)}
                    </td>
                    <td className="p-3 text-right">
                      <div className={`flex items-center justify-end gap-1 ${
                        org.trend === 'up' ? 'text-orange-400' :
                        org.trend === 'down' ? 'text-green-400' :
                        'text-gray-400'
                      }`}>
                        {org.trend === 'up' ? <TrendingUp className="w-4 h-4" /> :
                         org.trend === 'down' ? <TrendingDown className="w-4 h-4" /> : null}
                        <span className="text-sm font-medium">
                          {org.trend !== 'stable' && `${org.trendPercentage}%`}
                        </span>
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      {org.isAnomaly ? (
                        <Badge className="bg-red-500/20 text-red-300 border-red-500/30">
                          Anomaly
                        </Badge>
                      ) : (
                        <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                          Normal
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

      {/* Model Efficiency Analysis */}
      <Card className="bg-gray-900/50 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">Model Efficiency Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left p-3 text-sm font-medium text-gray-400">Model</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-400">Total Cost</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-400">Requests</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-400">Avg Cost/Req</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-400">Avg Tokens</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-400">Cost/Token</th>
                  <th className="text-center p-3 text-sm font-medium text-gray-400">Efficiency</th>
                </tr>
              </thead>
              <tbody>
                {data.modelEfficiency.map((model, index) => {
                  const effConfig = EFFICIENCY_CONFIG[model.efficiency as keyof typeof EFFICIENCY_CONFIG]
                  return (
                    <tr key={index} className="border-b border-gray-800 hover:bg-gray-800/50">
                      <td className="p-3">
                        <code className="text-indigo-400 text-sm">{model.model}</code>
                      </td>
                      <td className="p-3 text-right text-white font-medium">
                        {formatCurrency(model.totalCost)}
                      </td>
                      <td className="p-3 text-right text-gray-400">
                        {formatNumber(model.totalRequests)}
                      </td>
                      <td className="p-3 text-right text-gray-400">
                        ${model.avgCostPerRequest.toFixed(4)}
                      </td>
                      <td className="p-3 text-right text-gray-400">
                        {formatNumber(model.avgTokensPerRequest)}
                      </td>
                      <td className="p-3 text-right text-gray-400">
                        ${model.costPerToken.toFixed(6)}
                      </td>
                      <td className="p-3 text-center">
                        <span className={`text-sm font-medium ${effConfig.color}`}>
                          {effConfig.label}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
