'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { BarChart, Activity, DollarSign, Zap, TrendingUp, Calendar, Leaf, TreePine, Sparkles } from 'lucide-react'

interface UsageData {
  usage: any[]
  summary: {
    totalRequests: number
    totalTokens: number
    totalCost: number
    totalCo2: number
    totalEnergy: number
    averageLatency: number
    byProvider: Record<string, any>
    byModel: Record<string, any>
    byDay: Record<string, any>
    byMonth: Record<string, any>
  }
  totalRecords: number
}

export default function UsageDashboard() {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<UsageData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [days, setDays] = useState('30')
  const [provider, setProvider] = useState('all')
  const [refreshing, setRefreshing] = useState(false)

  const fetchUsageData = useCallback(async () => {
    try {
      setRefreshing(true)
      const params = new URLSearchParams({
        days,
        ...(provider !== 'all' && { provider })
      })

      const response = await fetch(`/api/usage?${params}`)
      if (!response.ok) {
        throw new Error('Failed to fetch usage data')
      }

      const result = await response.json()
      setData(result)
      setError(null)
    } catch (err) {
      console.error('Error fetching usage data:', err)
      setError('Failed to load usage data')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [days, provider])

  useEffect(() => {
    fetchUsageData()
  }, [fetchUsageData])

  const formatCost = (cost: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 6
    }).format(cost)
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num)
  }

  const formatCo2 = (grams: number) => {
    if (grams < 1) {
      return `${(grams * 1000).toFixed(1)}mg`
    } else if (grams < 1000) {
      return `${grams.toFixed(1)}g`
    } else {
      return `${(grams / 1000).toFixed(2)}kg`
    }
  }

  const formatEnergy = (kwh: number) => {
    if (kwh < 1) {
      return `${(kwh * 1000).toFixed(1)}Wh`
    } else {
      return `${kwh.toFixed(2)}kWh`
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="pt-6">
          <p className="text-red-800">{error}</p>
          <Button onClick={fetchUsageData} className="mt-4">
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (!data) {
    return null
  }

  const { summary } = data

  // Get top providers
  const topProviders = Object.entries(summary.byProvider)
    .sort((a, b) => b[1].cost - a[1].cost)
    .slice(0, 5)

  // Get top models
  const topModels = Object.entries(summary.byModel)
    .sort((a, b) => b[1].requests - a[1].requests)
    .slice(0, 5)

  // Get daily trend data (last 7 days)
  const dailyTrend = Object.entries(summary.byDay)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-7)

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap gap-4 items-center">
        <Select value={days} onValueChange={setDays}>
          <SelectTrigger className="w-[180px] bg-gray-800/50 border-gray-700 text-white">
            <SelectValue placeholder="Select period" />
          </SelectTrigger>
          <SelectContent className="bg-gray-800 border-gray-700 text-white">
            <SelectItem value="7" className="text-gray-200 focus:text-white">Last 7 days</SelectItem>
            <SelectItem value="30" className="text-gray-200 focus:text-white">Last 30 days</SelectItem>
            <SelectItem value="90" className="text-gray-200 focus:text-white">Last 90 days</SelectItem>
          </SelectContent>
        </Select>

        <Select value={provider} onValueChange={setProvider}>
          <SelectTrigger className="w-[180px] bg-gray-800/50 border-gray-700 text-white">
            <SelectValue placeholder="All providers" />
          </SelectTrigger>
          <SelectContent className="bg-gray-800 border-gray-700 text-white">
            <SelectItem value="all" className="text-gray-200 focus:text-white">All providers</SelectItem>
            <SelectItem value="openai" className="text-gray-200 focus:text-white">OpenAI</SelectItem>
            <SelectItem value="claude" className="text-gray-200 focus:text-white">Claude</SelectItem>
            <SelectItem value="gemini" className="text-gray-200 focus:text-white">Gemini</SelectItem>
            <SelectItem value="perplexity" className="text-gray-200 focus:text-white">Perplexity</SelectItem>
            <SelectItem value="grok" className="text-gray-200 focus:text-white">Grok</SelectItem>
          </SelectContent>
        </Select>

        <Button 
          onClick={fetchUsageData} 
          disabled={refreshing}
          variant="outline"
          className="bg-gray-800/50 border-gray-700 text-white hover:bg-gray-700"
        >
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Card className="bg-gray-900/50 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-200">
              Total Requests
            </CardTitle>
            <Activity className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{formatNumber(summary.totalRequests)}</div>
            <p className="text-xs text-gray-400">
              {data.totalRecords} total records
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/50 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-200">
              Total Cost
            </CardTitle>
            <DollarSign className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{formatCost(summary.totalCost)}</div>
            <p className="text-xs text-gray-400">
              Last {days} days
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/50 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-200">
              Total Tokens
            </CardTitle>
            <Zap className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{formatNumber(summary.totalTokens)}</div>
            <p className="text-xs text-gray-400">
              Input + Output tokens
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/50 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-200">
              Avg Latency
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{summary.averageLatency}ms</div>
            <p className="text-xs text-gray-400">
              Response time
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-900/30 to-emerald-900/30 border-green-700/50 backdrop-blur-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-200">
              CO₂ Emissions
            </CardTitle>
            <Leaf className="h-4 w-4 text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-100">{formatCo2(summary.totalCo2)}</div>
            <p className="text-xs text-green-400/70">
              Carbon footprint
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-900/30 to-cyan-900/30 border-blue-700/50 backdrop-blur-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-200">
              Energy Used
            </CardTitle>
            <Sparkles className="h-4 w-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-100">{formatEnergy(summary.totalEnergy)}</div>
            <p className="text-xs text-blue-400/70">
              Power consumption
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Provider Breakdown */}
      <Card className="bg-gray-900/50 border-gray-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-gray-200">
            <BarChart className="h-5 w-5" />
            Top Providers by Cost
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topProviders.map(([provider, stats]) => {
              const percentage = (stats.cost / summary.totalCost) * 100
              return (
                <div key={provider} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-medium capitalize text-white">{provider}</span>
                      <span className="text-sm text-gray-400">
                        ({stats.requests} requests)
                      </span>
                    </div>
                    <span className="font-medium text-white">{formatCost(stats.cost)}</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Model Usage */}
      <Card className="bg-gray-900/50 border-gray-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-gray-200">
            <Activity className="h-5 w-5" />
            Top Models by Requests
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {topModels.map(([model, stats]) => (
              <div key={model} className="flex items-center justify-between">
                <div>
                  <span className="font-medium text-white">{model}</span>
                  <p className="text-sm text-gray-400">
                    {formatNumber(stats.tokens)} tokens
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-white">{stats.requests} requests</p>
                  <p className="text-sm text-gray-400">{formatCost(stats.cost)}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Daily Trend with CO2 */}
      <Card className="bg-gray-900/50 border-gray-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-gray-200">
            <Calendar className="h-5 w-5" />
            Daily Usage & CO₂ Trend
          </CardTitle>
          <p className="text-sm text-gray-400 mt-1">Cost and carbon footprint over time</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {dailyTrend.map(([date, stats]) => {
              const maxCost = Math.max(...dailyTrend.map(([_, s]) => s.cost))
              const maxCo2 = Math.max(...dailyTrend.map(([_, s]) => s.co2))
              const costPercentage = (stats.cost / maxCost) * 100
              const co2Percentage = (stats.co2 / maxCo2) * 100

              return (
                <div key={date} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white font-medium">{new Date(date).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric'
                    })}</span>
                    <span className="text-gray-400">
                      {stats.requests} requests
                    </span>
                  </div>

                  {/* Cost Bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5">
                        <DollarSign className="h-3 w-3 text-indigo-400" />
                        <span className="text-gray-400">Cost</span>
                      </div>
                      <span className="font-mono text-indigo-300">{formatCost(stats.cost)}</span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${Math.min(costPercentage, 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* CO2 Bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5">
                        <Leaf className="h-3 w-3 text-green-400" />
                        <span className="text-gray-400">CO₂</span>
                      </div>
                      <span className="font-mono text-green-300">{formatCo2(stats.co2)}</span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${Math.min(co2Percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Monthly CO2 Summary */}
      <Card className="bg-gradient-to-br from-gray-900/50 via-green-900/10 to-emerald-900/10 border-green-700/30 backdrop-blur-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-100">
            <TreePine className="h-5 w-5 text-green-400" />
            Monthly Environmental Impact
          </CardTitle>
          <p className="text-sm text-gray-400 mt-1">Your carbon footprint and sustainability metrics</p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* Total CO2 */}
            <div className="p-4 rounded-xl bg-green-900/20 border border-green-700/30">
              <div className="flex items-center gap-2 mb-2">
                <Leaf className="h-4 w-4 text-green-400" />
                <span className="text-xs text-green-400 uppercase font-semibold">Total CO₂</span>
              </div>
              <div className="text-2xl font-bold text-green-100">{formatCo2(summary.totalCo2)}</div>
              <p className="text-xs text-gray-400 mt-1">Carbon emissions</p>
            </div>

            {/* Trees Equivalent */}
            <div className="p-4 rounded-xl bg-emerald-900/20 border border-emerald-700/30">
              <div className="flex items-center gap-2 mb-2">
                <TreePine className="h-4 w-4 text-emerald-400" />
                <span className="text-xs text-emerald-400 uppercase font-semibold">Trees Needed</span>
              </div>
              <div className="text-2xl font-bold text-emerald-100">
                {(summary.totalCo2 / 21.77).toFixed(1)}
              </div>
              <p className="text-xs text-gray-400 mt-1">To offset this CO₂</p>
            </div>

            {/* Driving Equivalent */}
            <div className="p-4 rounded-xl bg-blue-900/20 border border-blue-700/30">
              <div className="flex items-center gap-2 mb-2">
                <Activity className="h-4 w-4 text-blue-400" />
                <span className="text-xs text-blue-400 uppercase font-semibold">Driving Km</span>
              </div>
              <div className="text-2xl font-bold text-blue-100">
                {(summary.totalCo2 / 120).toFixed(1)}
              </div>
              <p className="text-xs text-gray-400 mt-1">Equivalent distance</p>
            </div>

            {/* Energy Used */}
            <div className="p-4 rounded-xl bg-purple-900/20 border border-purple-700/30">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-4 w-4 text-purple-400" />
                <span className="text-xs text-purple-400 uppercase font-semibold">Energy</span>
              </div>
              <div className="text-2xl font-bold text-purple-100">
                {formatEnergy(summary.totalEnergy)}
              </div>
              <p className="text-xs text-gray-400 mt-1">Power consumed</p>
            </div>
          </div>

          {/* Monthly Breakdown */}
          {Object.keys(summary.byMonth).length > 0 && (
            <div className="mt-6 pt-6 border-t border-green-700/30">
              <h4 className="text-sm font-medium text-green-200 mb-4">Monthly Breakdown</h4>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {Object.entries(summary.byMonth)
                  .sort((a, b) => b[0].localeCompare(a[0]))
                  .slice(0, 3)
                  .map(([month, stats]) => (
                    <div key={month} className="p-3 rounded-lg bg-gray-800/50 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-white">
                          {new Date(month + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-gray-400">CO₂:</span>
                          <span className="ml-1 font-mono text-green-400">{formatCo2(stats.co2)}</span>
                        </div>
                        <div>
                          <span className="text-gray-400">Cost:</span>
                          <span className="ml-1 font-mono text-indigo-400">{formatCost(stats.cost)}</span>
                        </div>
                        <div>
                          <span className="text-gray-400">Requests:</span>
                          <span className="ml-1 font-mono text-gray-300">{stats.requests}</span>
                        </div>
                        <div>
                          <span className="text-gray-400">Energy:</span>
                          <span className="ml-1 font-mono text-blue-400">{formatEnergy(stats.energy)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Usage Table */}
      <Card className="bg-gray-900/50 border-gray-700">
        <CardHeader>
          <CardTitle className="text-gray-200">Recent API Calls</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-gray-300">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left py-2 font-medium text-gray-200">Time</th>
                  <th className="text-left py-2 font-medium text-gray-200">Provider</th>
                  <th className="text-left py-2 font-medium text-gray-200">Model</th>
                  <th className="text-right py-2 font-medium text-gray-200">Tokens</th>
                  <th className="text-right py-2 font-medium text-gray-200">Cost</th>
                  <th className="text-right py-2 font-medium text-gray-200">Latency</th>
                </tr>
              </thead>
              <tbody>
                {data.usage.slice(0, 10).map((usage) => (
                  <tr key={usage.id} className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
                    <td className="py-2 text-gray-300">
                      {new Date(usage.timestamp).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="py-2 capitalize text-gray-300">{usage.provider}</td>
                    <td className="py-2 text-gray-300">{usage.model}</td>
                    <td className="py-2 text-right text-gray-300">{formatNumber(usage.totalTokens)}</td>
                    <td className="py-2 text-right text-gray-300">{formatCost(usage.cost)}</td>
                    <td className="py-2 text-right text-gray-300">{usage.latency}ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}