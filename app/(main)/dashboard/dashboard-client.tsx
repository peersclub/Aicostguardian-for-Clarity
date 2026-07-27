'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Session } from 'next-auth'
import { motion } from 'framer-motion'
import Link from 'next/link'
import {
  TrendingUp,
  DollarSign,
  Users,
  Target,
  Globe,
  Shield,
  Brain,
  Clock,
  Activity,
  Settings,
  RefreshCw,
  TrendingDown as TrendingDownIcon,
  Zap,
  Terminal
} from 'lucide-react'
import { getAIProviderLogo } from '@/components/ui/ai-logos'
import UsageDashboard from '@/components/usage/UsageDashboard'
import { Co2Widget } from '@/components/co2/Co2Widget'
import { SyncDetailModal } from '@/components/dashboard/SyncDetailModal'
import { GlobalProgressBar } from '@/components/ui/GlobalProgressBar'

interface SyncLog {
  id: string
  message: string
  status: 'pending' | 'success' | 'error'
  timestamp: string
}

function DashboardV2Content() {
  const { data: session } = useSession()
  const [selectedTimeframe, setSelectedTimeframe] = useState('30d')
  const [isLoading, setIsLoading] = useState(true)
  const [dashboardData, setDashboardData] = useState<any>(null)
  const [hasApiKeys, setHasApiKeys] = useState<boolean | null>(null)
  const [recentCalls, setRecentCalls] = useState<any[]>([])

  // Sync State
  const [isSyncing, setIsSyncing] = useState(false)
  const [showSyncModal, setShowSyncModal] = useState(false)
  const [syncLogs, setSyncLogs] = useState<SyncLog[]>([])

  useEffect(() => {
    fetchDashboardData()
    checkApiKeys()
    fetchRecentCalls()
  }, [selectedTimeframe])

  const checkApiKeys = async () => {
    try {
      const response = await fetch('/api/keys/status')
      if (response.ok) {
        const data = await response.json()
        setHasApiKeys(data.hasAnyKeys || false)
      }
    } catch (error) {
      console.error('Failed to check API keys:', error)
      setHasApiKeys(false)
    }
  }

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/dashboard/metrics?timeframe=${selectedTimeframe}`)
      if (response.ok) {
        const data = await response.json()
        setDashboardData(data)
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchRecentCalls = async () => {
    try {
      const response = await fetch('/api/usage-logs?limit=5')
      if (response.ok) {
        const data = await response.json()
        setRecentCalls(data.logs || [])
      }
    } catch (error) {
      console.error('Failed to fetch recent calls:', error)
    }
  }

  const addSyncLog = (message: string, status: 'pending' | 'success' | 'error' = 'pending') => {
    const newLog: SyncLog = {
      id: Math.random().toString(36).substr(2, 9),
      message,
      status,
      timestamp: new Date().toISOString()
    }
    setSyncLogs(prev => [...prev, newLog])
    return newLog.id
  }

  const updateSyncLog = (id: string, status: 'success' | 'error') => {
    setSyncLogs(prev => prev.map(log => log.id === id ? { ...log, status } : log))
  }

  const handleDetailedSync = async () => {
    if (isSyncing) return
    setIsSyncing(true)
    setShowSyncModal(true)
    setSyncLogs([])

    try {
      addSyncLog('Initializing sync process...', 'success')
      const id1 = addSyncLog('Checking configured AI providers...')
      await new Promise(r => setTimeout(r, 800))
      updateSyncLog(id1, 'success')

      const id2 = addSyncLog('Fetching latest usage data from providers...')
      const syncResponse = await fetch('/api/sync/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timeframe: selectedTimeframe })
      })

      if (syncResponse.ok) {
        updateSyncLog(id2, 'success')
        addSyncLog('Data normalization complete.', 'success')
        addSyncLog('Updating dashboard metrics...', 'success')
        await fetchDashboardData()
        await fetchRecentCalls()
        addSyncLog('Sync complete! All systems up to date.', 'success')
      } else {
        updateSyncLog(id2, 'error')
        addSyncLog('Failed to sync with some providers.', 'error')
      }
    } catch (error) {
      console.error('Sync failed:', error)
      addSyncLog('Critical error during sync process.', 'error')
    } finally {
      setIsSyncing(false)
    }
  }

  const handleSyncModalComplete = () => {
    setShowSyncModal(false)
    setSyncLogs([])
  }

  const executiveMetrics = dashboardData?.executiveMetrics || {
    totalSpend: 0,
    monthlyGrowth: 0,
    efficiency: 0,
    quarterlyTrend: 0,
    riskScore: 0,
    complianceScore: 0,
    costPerEmployee: 0
  }
  const businessInsights = dashboardData?.businessInsights || []
  const providers = dashboardData?.providers || []
  const teamMetrics = dashboardData?.teamMetrics || { topDepartments: [], activeUsers: 0 }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'optimal': case 'excellent': case 'active': return 'text-green-400 bg-green-500/20'
      case 'good': case 'on-track': return 'text-blue-400 bg-blue-500/20'
      case 'review': case 'over-budget': case 'pending': return 'text-yellow-400 bg-yellow-500/20'
      case 'urgent': case 'error': return 'text-red-400 bg-red-500/20'
      default: return 'text-gray-400 bg-gray-500/20'
    }
  }

  const formatTimeAgo = (dateStr: string) => {
    if (!dateStr) return 'Never'
    const diff = Date.now() - new Date(dateStr).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins}m ago`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours}h ago`
    return `${Math.floor(hours / 24)}d ago`
  }

  return (
    <>
      <GlobalProgressBar isLoading={isLoading || isSyncing} />
      <div className="min-h-screen bg-surface-0 relative overflow-hidden transition-colors duration-300">
        {/* Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/10 via-transparent to-purple-900/10 dark:from-indigo-900/20 dark:via-black dark:to-purple-900/20" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-pulse delay-1000" />
        </div>

        <div className="relative z-10 min-h-screen py-6">
          <div className="max-w-7xl mx-auto px-6">

            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-indigo-500/20 rounded-lg">
                      <Brain className="w-6 h-6 text-indigo-500" />
                    </div>
                    <h1 className="text-3xl font-bold text-foreground">AI Intelligence Center</h1>
                    <span className="px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full border border-primary/20">
                      v2.0 Enterprise
                    </span>
                  </div>
                  <p className="text-secondary">Strategic AI operations dashboard for executive decision-making</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-card rounded-lg border border-border shadow-sm">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-sm text-foreground">Live Monitoring</span>
                  </div>
                  <button
                    onClick={handleDetailedSync}
                    disabled={isSyncing}
                    className="px-4 py-2 bg-card text-foreground border border-border rounded-lg hover:bg-accent transition-colors font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                  >
                    <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                    {isSyncing ? 'Syncing...' : 'Sync Data'}
                  </button>
                </div>
              </div>

              <SyncDetailModal
                isOpen={showSyncModal}
                onClose={() => setShowSyncModal(false)}
                onComplete={handleSyncModalComplete}
                isLoading={isSyncing}
                logs={syncLogs}
              />
            </motion.div>

            {/* Content */}
            {isLoading ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-center py-20 mt-8"
              >
                <div className="text-center">
                  <RefreshCw className="w-12 h-12 text-gray-500 dark:text-gray-400 animate-spin mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">Loading dashboard data...</p>
                </div>
              </motion.div>
            ) : hasApiKeys === false ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-lg rounded-2xl border border-gray-200 dark:border-gray-800 p-12 text-center mt-8"
              >
                <Activity className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Welcome to AI Cost Guardian</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                  Start tracking your AI usage and costs by adding your API keys.
                </p>
                <div className="flex gap-4 justify-center">
                  <Link
                    href="/settings/api-keys"
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-2 shadow-md"
                  >
                    <Settings className="w-4 h-4" />
                    Configure API Keys
                  </Link>
                </div>
              </motion.div>
            ) : (
              <>
                {/* Executive KPI Grid */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
                >
                  {/* Total Spend */}
                  <div className="bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-900/50 dark:to-emerald-800/50 backdrop-blur-xl rounded-2xl border border-green-200 dark:border-green-500/30 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-2 bg-green-200/50 dark:bg-green-500/20 rounded-lg">
                        <DollarSign className="w-6 h-6 text-green-700 dark:text-green-400" />
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-green-900 dark:text-white">${(executiveMetrics.totalSpend / 1000).toFixed(1)}K</div>
                        <div className="text-green-700 dark:text-green-300 text-sm">Monthly Investment</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-green-700 dark:text-green-400" />
                      <span className="text-green-700 dark:text-green-300 text-sm">+{executiveMetrics.monthlyGrowth}% vs last month</span>
                    </div>
                  </div>

                  {/* Efficiency */}
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/50 dark:to-blue-800/50 backdrop-blur-xl rounded-2xl border border-blue-200 dark:border-blue-500/30 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-2 bg-blue-200/50 dark:bg-blue-500/20 rounded-lg">
                        <Target className="w-6 h-6 text-blue-700 dark:text-blue-400" />
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-blue-900 dark:text-white">{executiveMetrics.efficiency.toFixed(1)}%</div>
                        <div className="text-blue-700 dark:text-blue-300 text-sm">Efficiency Score</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                      <span className="text-blue-700 dark:text-blue-300 text-sm">+{executiveMetrics.quarterlyTrend}% this quarter</span>
                    </div>
                  </div>

                  {/* Risk */}
                  <div className="bg-gradient-to-br from-amber-50 to-orange-100 dark:from-amber-900/50 dark:to-orange-800/50 backdrop-blur-xl rounded-2xl border border-amber-200 dark:border-amber-500/30 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-2 bg-amber-200/50 dark:bg-amber-500/20 rounded-lg">
                        <Shield className="w-6 h-6 text-amber-700 dark:text-amber-400" />
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-amber-900 dark:text-white">{executiveMetrics.riskScore || 0}</div>
                        <div className="text-amber-700 dark:text-amber-300 text-sm">Risk Score</div>
                      </div>
                    </div>
                    <div className="mt-3 text-xs text-amber-800 dark:text-amber-200">
                      Compliance: {(executiveMetrics.complianceScore || 0).toFixed(1)}%
                    </div>
                  </div>

                  {/* Active Users */}
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/50 dark:to-purple-800/50 backdrop-blur-xl rounded-2xl border border-purple-200 dark:border-purple-500/30 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-2 bg-purple-200/50 dark:bg-purple-500/20 rounded-lg">
                        <Users className="w-6 h-6 text-purple-700 dark:text-purple-400" />
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-purple-900 dark:text-white">
                          {teamMetrics?.activeUsers || 0}
                        </div>
                        <div className="text-purple-700 dark:text-purple-300 text-sm">Active Users</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-purple-700 dark:text-purple-400" />
                      <span className="text-purple-700 dark:text-purple-300 text-sm">${executiveMetrics.costPerEmployee || 0}/user</span>
                    </div>
                  </div>
                </motion.div>

                {/* Provider Status + Recent API Calls */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                  {/* Provider Connection Status - Enhanced */}
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-card rounded-2xl border border-border p-6 shadow-sm"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                        <Globe className="w-5 h-5 text-indigo-500" />
                        Provider Status
                      </h3>
                      <span className="text-xs text-muted-foreground">
                        {providers.length} connected
                      </span>
                    </div>

                    <div className="space-y-3">
                      {providers.length > 0 ? providers.map((provider: any) => (
                        <div key={provider.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border border-border">
                          <div className="flex items-center gap-3">
                            {getAIProviderLogo(provider.id, 'w-8 h-8')}
                            <div>
                              <h4 className="text-foreground font-semibold capitalize">{provider.name}</h4>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Clock className="w-3 h-3" />
                                {formatTimeAgo(provider.lastSyncedAt)}
                                <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(provider.status)}`}>
                                  {provider.status}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-foreground font-semibold">${(provider.spend || 0).toFixed(2)}</div>
                            <div className={`text-xs flex items-center gap-1 justify-end ${provider.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                              {provider.trend === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDownIcon className="w-3 h-3" />}
                              {provider.change || 0}%
                            </div>
                          </div>
                        </div>
                      )) : (
                        <div className="text-center py-8 text-muted-foreground">
                          <Globe className="w-8 h-8 mx-auto mb-2 opacity-50" />
                          <p>No providers connected</p>
                          <Link href="/settings/api-keys" className="text-primary text-sm hover:underline">
                            Add API Keys →
                          </Link>
                        </div>
                      )}
                    </div>
                  </motion.div>

                  {/* Recent API Calls */}
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.25 }}
                    className="bg-card rounded-2xl border border-border p-6 shadow-sm"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                        <Terminal className="w-5 h-5 text-green-500" />
                        Recent API Calls
                      </h3>
                      <Link href="/usage-logs" className="text-xs text-primary hover:underline">
                        View all →
                      </Link>
                    </div>

                    <div className="space-y-3">
                      {recentCalls.length > 0 ? recentCalls.map((call: any, index: number) => (
                        <div key={call.id || index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-border">
                          <div className="flex items-center gap-3">
                            {getAIProviderLogo(call.provider, 'w-6 h-6')}
                            <div>
                              <div className="text-foreground text-sm font-medium">{call.model}</div>
                              <div className="text-xs text-muted-foreground">
                                {call.totalTokens?.toLocaleString() || 0} tokens
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-foreground text-sm font-medium">${call.cost?.toFixed(4) || '0.00'}</div>
                            <div className="text-xs text-muted-foreground">
                              {formatTimeAgo(call.timestamp)}
                            </div>
                          </div>
                        </div>
                      )) : (
                        <div className="text-center py-8 text-muted-foreground">
                          <Terminal className="w-8 h-8 mx-auto mb-2 opacity-50" />
                          <p>No API calls yet</p>
                          <p className="text-xs mt-1">Usage will appear here when you make AI API calls</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                </div>

                {/* Insights */}
                {businessInsights.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="mt-6"
                  >
                    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-500/20 p-6">
                      <div className="flex items-center gap-3 mb-6">
                        <Brain className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                        <h3 className="text-lg font-semibold text-foreground">AI Business Intelligence</h3>
                      </div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {businessInsights.map((insight: any, index: number) => (
                          <div key={index} className="p-6 bg-white dark:bg-gray-800/50 rounded-xl border border-border shadow-sm">
                            <div className="flex justify-between mb-2">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(insight.priority)}`}>
                                {insight.priority}
                              </span>
                              <span className="text-green-600 font-semibold">{insight.impact}</span>
                            </div>
                            <h4 className="font-semibold text-foreground mb-1">{insight.title}</h4>
                            <p className="text-muted-foreground text-sm">{insight.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Departments */}
                {teamMetrics.topDepartments?.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                    className="mt-6"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-foreground">Top Departments</h3>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                      {teamMetrics.topDepartments.map((dept: any) => (
                        <Link key={dept.id} href={`/departments/${dept.slug}`}>
                          <div className="p-6 bg-card rounded-xl border border-border hover:border-primary transition-colors cursor-pointer group">
                            <div className="flex items-center gap-3">
                              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: dept.color || '#6366f1' }} />
                              <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">{dept.name}</h4>
                            </div>
                            <span className="text-xs bg-muted px-2 py-1 rounded-full text-muted-foreground">{dept.users} users</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Usage Trends - Moved Lower */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="mt-6"
                >
                  <UsageDashboard />
                </motion.div>

                {/* CO2 Widget - Moved to Bottom, No Border */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45 }}
                  className="mt-6"
                >
                  {session?.user?.id && (
                    <Co2Widget
                      level="user"
                      entityId={session?.user?.id}
                      period="monthly"
                      className="border-0 shadow-none bg-transparent"
                    />
                  )}
                </motion.div>
              </>
            )}

          </div>
        </div>
      </div>
    </>
  )
}

interface DashboardClientProps {
  initialSession?: Session | null
}

export default function DashboardClient({ initialSession }: DashboardClientProps) {
  const { data: session, status } = useSession()
  const activeSession = session || initialSession

  if (status === 'loading' && !initialSession) {
    return (
      <div className="min-h-screen bg-surface-0 flex items-center justify-center">
        <div className="text-primary">Loading...</div>
      </div>
    )
  }

  if (!activeSession) {
    return null
  }

  return <DashboardV2Content />
}