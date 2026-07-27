'use client'

import { useState, useEffect } from 'react'
import { Activity, Database, Zap, Server, AlertCircle, CheckCircle, XCircle, RefreshCw, TrendingUp, MemoryStick, Clock } from 'lucide-react'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface HealthData {
  overall: {
    status: 'healthy' | 'degraded' | 'down'
    healthyComponents: number
    totalComponents: number
    lastChecked: string
  }
  components: {
    database: {
      healthy: boolean
      responseTime?: number
      status?: string
      stats?: {
        users: number
        organizations: number
        usageLogs: number
      }
      error?: string
    }
    redis: {
      healthy: boolean
      configured?: boolean
      responseTime?: number
      status?: string
      cacheSize?: number
      error?: string
    }
    aiProviders: Array<{
      name: string
      displayName: string
      status: string
      recentRequests: number
      avgCost?: number
      lastChecked: string
    }>
  }
  metrics: {
    last24Hours: {
      totalRequests: number
      totalTokens: number
      totalCost: number
      avgCostPerRequest: number
      requestsPerHour: number
    }
    memory: {
      usage: any
      formatted: {
        heapUsed: string
        heapTotal: string
        rss: string
      }
    }
    uptime: {
      seconds: number
      formatted: string
    }
  } | null
  recentErrors: any[]
}

export default function SystemHealthTab() {
  const [healthData, setHealthData] = useState<HealthData | null>(null)
  const [loading, setLoading] = useState(true)
  const [autoRefresh, setAutoRefresh] = useState(false)
  const [refreshInterval, setRefreshInterval] = useState(30) // seconds

  const loadHealthData = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/super-admin/system/health')
      if (!res.ok) throw new Error('Failed to load health data')

      const data = await res.json()
      setHealthData(data)
    } catch (error) {
      console.error('Failed to load health data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadHealthData()
  }, [])

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(loadHealthData, refreshInterval * 1000)
      return () => clearInterval(interval)
    }
  }, [autoRefresh, refreshInterval])

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount)
  }

  const getStatusColor = (status: 'healthy' | 'degraded' | 'down' | 'excellent' | 'good' | 'slow' | 'operational' | 'unknown') => {
    switch (status) {
      case 'healthy':
      case 'excellent':
      case 'operational':
        return 'text-green-400'
      case 'good':
      case 'degraded':
        return 'text-yellow-400'
      case 'slow':
      case 'down':
      case 'unknown':
        return 'text-red-400'
      default:
        return 'text-gray-400'
    }
  }

  const getStatusIcon = (healthy: boolean) => {
    return healthy ? (
      <CheckCircle className="w-5 h-5 text-green-400" />
    ) : (
      <XCircle className="w-5 h-5 text-red-400" />
    )
  }

  const getProviderLogo = (provider: string) => {
    const logos: Record<string, string> = {
      'openai': '🤖',
      'anthropic': '🧠',
      'google': '🔷',
      'grok': '✨',
      'perplexity': '🔍',
      'cohere': '💫',
      'mistral': '🌪️'
    }
    return logos[provider.toLowerCase()] || '🤖'
  }

  if (loading || !healthData) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading system health...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">System Health</h2>
          <p className="text-sm text-gray-400 mt-1">
            Real-time platform monitoring and diagnostics
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-400">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded border-gray-600 bg-gray-800 text-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
            Auto-refresh ({refreshInterval}s)
          </label>
          <button
            onClick={loadHealthData}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh Now
          </button>
        </div>
      </div>

      {/* Overall Status */}
      <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
              healthData.overall.status === 'healthy' ? 'bg-green-500/20' :
              healthData.overall.status === 'degraded' ? 'bg-yellow-500/20' :
              'bg-red-500/20'
            }`}>
              {healthData.overall.status === 'healthy' ? (
                <CheckCircle className="w-8 h-8 text-green-400" />
              ) : healthData.overall.status === 'degraded' ? (
                <AlertCircle className="w-8 h-8 text-yellow-400" />
              ) : (
                <XCircle className="w-8 h-8 text-red-400" />
              )}
            </div>
            <div>
              <h3 className="text-2xl font-bold text-white capitalize">
                {healthData.overall.status}
              </h3>
              <p className="text-gray-400">
                {healthData.overall.healthyComponents} of {healthData.overall.totalComponents} components operational
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-400">Last Checked</div>
            <div className="text-white font-medium">
              {new Date(healthData.overall.lastChecked).toLocaleTimeString()}
            </div>
          </div>
        </div>
      </div>

      {/* Component Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Database Status */}
        <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <Database className="w-5 h-5 text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">Database</h3>
            </div>
            {getStatusIcon(healthData.components.database.healthy)}
          </div>

          {healthData.components.database.healthy ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Response Time</span>
                <span className={`font-medium ${getStatusColor((healthData.components.database.status || 'unknown') as any)}`}>
                  {healthData.components.database.responseTime}ms
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Status</span>
                <span className={`font-medium capitalize ${getStatusColor((healthData.components.database.status || 'unknown') as any)}`}>
                  {healthData.components.database.status}
                </span>
              </div>
              {healthData.components.database.stats && (
                <div className="pt-3 border-t border-gray-700 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Users</span>
                    <span className="text-white font-medium">{formatNumber(healthData.components.database.stats.users)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Organizations</span>
                    <span className="text-white font-medium">{formatNumber(healthData.components.database.stats.organizations)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Usage Logs</span>
                    <span className="text-white font-medium">{formatNumber(healthData.components.database.stats.usageLogs)}</span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-red-400">
              {healthData.components.database.error || 'Database connection failed'}
            </div>
          )}
        </div>

        {/* Redis Status */}
        <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                <Zap className="w-5 h-5 text-red-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">Redis Cache</h3>
            </div>
            {getStatusIcon(healthData.components.redis.healthy)}
          </div>

          {healthData.components.redis.healthy ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Response Time</span>
                <span className={`font-medium ${getStatusColor((healthData.components.redis.status || 'unknown') as any)}`}>
                  {healthData.components.redis.responseTime}ms
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Status</span>
                <span className={`font-medium capitalize ${getStatusColor((healthData.components.redis.status || 'unknown') as any)}`}>
                  {healthData.components.redis.status}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Cache Size</span>
                <span className="text-white font-medium">{healthData.components.redis.cacheSize || 0}</span>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-yellow-400">
                {healthData.components.redis.status || 'Using in-memory fallback'}
              </div>
              <div className="text-sm text-gray-400">
                {healthData.components.redis.configured === false
                  ? 'Redis not configured - using in-memory cache'
                  : healthData.components.redis.error}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* AI Provider Status Grid */}
      <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Server className="w-5 h-5" />
          AI Provider Status
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {healthData.components.aiProviders.map((provider) => (
            <div
              key={provider.name}
              className="bg-gray-800/50 rounded-xl p-4 border border-gray-700"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{getProviderLogo(provider.name)}</span>
                  <span className="font-medium text-white">{provider.displayName}</span>
                </div>
                <div className={`w-2 h-2 rounded-full ${
                  provider.status === 'operational' ? 'bg-green-400' : 'bg-gray-500'
                }`} />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Status</span>
                  <span className={`font-medium capitalize ${getStatusColor(provider.status as any)}`}>
                    {provider.status}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Requests (1h)</span>
                  <span className="text-white font-medium">{formatNumber(provider.recentRequests)}</span>
                </div>
                {provider.avgCost !== undefined && provider.avgCost > 0 && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Avg Cost</span>
                    <span className="text-indigo-400 font-medium">{formatCurrency(provider.avgCost)}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Performance Metrics */}
      {healthData.metrics && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 24-Hour Stats */}
          <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 p-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Last 24 Hours
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Total Requests</span>
                <span className="text-2xl font-bold text-white">
                  {formatNumber(healthData.metrics.last24Hours.totalRequests)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Total Tokens</span>
                <span className="text-2xl font-bold text-green-400">
                  {formatNumber(healthData.metrics.last24Hours.totalTokens)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Total Cost</span>
                <span className="text-2xl font-bold text-indigo-400">
                  {formatCurrency(healthData.metrics.last24Hours.totalCost)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-700">
                <div>
                  <div className="text-sm text-gray-400">Requests/Hour</div>
                  <div className="text-xl font-bold text-blue-400">
                    {formatNumber(healthData.metrics.last24Hours.requestsPerHour)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-400">Avg Cost/Request</div>
                  <div className="text-xl font-bold text-purple-400">
                    {formatCurrency(healthData.metrics.last24Hours.avgCostPerRequest)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* System Resources */}
          <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 p-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <MemoryStick className="w-5 h-5" />
              System Resources
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400">Heap Used</span>
                  <span className="text-white font-medium">{healthData.metrics.memory.formatted.heapUsed}</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full"
                    style={{
                      width: `${(healthData.metrics.memory.usage.heapUsed / healthData.metrics.memory.usage.heapTotal) * 100}%`
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400">Heap Total</span>
                  <span className="text-white font-medium">{healthData.metrics.memory.formatted.heapTotal}</span>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400">RSS Memory</span>
                  <span className="text-white font-medium">{healthData.metrics.memory.formatted.rss}</span>
                </div>
              </div>
              <div className="pt-4 border-t border-gray-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-400">Uptime</span>
                  </div>
                  <span className="text-xl font-bold text-green-400">
                    {healthData.metrics.uptime.formatted}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Errors */}
      {healthData.recentErrors.length > 0 && (
        <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-400" />
            Recent Errors
          </h3>
          <div className="space-y-2">
            {healthData.recentErrors.map((error, index) => (
              <div
                key={index}
                className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="text-red-400 font-medium">{error.message}</div>
                    <div className="text-sm text-gray-400 mt-1">{error.stack}</div>
                  </div>
                  <div className="text-sm text-gray-500">{error.timestamp}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Errors Message */}
      {healthData.recentErrors.length === 0 && (
        <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 p-6">
          <div className="flex items-center gap-3 text-green-400">
            <CheckCircle className="w-6 h-6" />
            <div>
              <h3 className="text-lg font-semibold">No Recent Errors</h3>
              <p className="text-sm text-gray-400 mt-1">System is running smoothly</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
