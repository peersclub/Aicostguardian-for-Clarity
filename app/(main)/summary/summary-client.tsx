'use client'

import { useState, useEffect, useCallback } from 'react'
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
    Terminal,
    Zap,
    Layers,
    PieChart,
    ExternalLink
} from 'lucide-react'
import {
    AreaChart,
    Area,
    PieChart as ReChartPie,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts'
import { getAIProviderLogo } from '@/components/ui/ai-logos'
import { SyncDetailModal } from '@/components/dashboard/SyncDetailModal'
import { GlobalProgressBar } from '@/components/ui/GlobalProgressBar'

const PROVIDER_COLORS: Record<string, string> = {
    openai: '#10a37f',
    anthropic: '#8b5cf6',
    google: '#4285f4',
    xai: '#1d9bf0',
    perplexity: '#ff4545',
    mistral: '#ff7000'
}

interface SyncLog {
    id: string
    message: string
    status: 'pending' | 'success' | 'error'
    timestamp: string
}

const AUTO_REFRESH_INTERVAL = 5 * 60 * 1000 // 5 minutes

function SummaryContent() {
    const { data: session } = useSession()
    const [selectedTimeframe, setSelectedTimeframe] = useState('30d')
    const [isLoading, setIsLoading] = useState(true)
    const [dashboardData, setDashboardData] = useState<any>(null)
    const [hasApiKeys, setHasApiKeys] = useState<boolean | null>(null)
    const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null)
    const [nextRefreshIn, setNextRefreshIn] = useState(AUTO_REFRESH_INTERVAL / 1000)

    // Sync State
    const [isSyncing, setIsSyncing] = useState(false)
    const [showSyncModal, setShowSyncModal] = useState(false)
    const [syncLogs, setSyncLogs] = useState<SyncLog[]>([])
    const [recentCalls, setRecentCalls] = useState<any[]>([])

    const fetchDashboardData = useCallback(async (silent = false) => {
        try {
            if (!silent) setIsLoading(true)
            const response = await fetch(`/api/dashboard/metrics?timeframe=${selectedTimeframe}`)
            if (response.ok) {
                const data = await response.json()
                setDashboardData(data)
                setLastSyncTime(new Date())
            }
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error)
        } finally {
            if (!silent) setIsLoading(false)
        }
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

    // Initial fetch
    useEffect(() => {
        fetchDashboardData()
        checkApiKeys()
        fetchRecentCalls()
    }, [fetchDashboardData])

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

    // Auto-refresh timer
    useEffect(() => {
        const refreshTimer = setInterval(() => {
            fetchDashboardData(true) // Silent refresh
            setNextRefreshIn(AUTO_REFRESH_INTERVAL / 1000)
        }, AUTO_REFRESH_INTERVAL)

        const countdownTimer = setInterval(() => {
            setNextRefreshIn(prev => Math.max(0, prev - 1))
        }, 1000)

        return () => {
            clearInterval(refreshTimer)
            clearInterval(countdownTimer)
        }
    }, [fetchDashboardData])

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
                addSyncLog('Sync complete! All systems up to date.', 'success')
                setNextRefreshIn(AUTO_REFRESH_INTERVAL / 1000)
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
        totalSpend: 0, monthlyGrowth: 0, efficiency: 0, quarterlyTrend: 0,
        riskScore: 0, complianceScore: 0, costPerEmployee: 0
    }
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

    const formatTimeAgo = (date: Date | string | null) => {
        if (!date) return 'Never'
        const diff = Date.now() - new Date(date).getTime()
        const mins = Math.floor(diff / 60000)
        if (mins < 1) return 'Just now'
        if (mins < 60) return `${mins}m ago`
        const hours = Math.floor(mins / 60)
        if (hours < 24) return `${hours}h ago`
        return `${Math.floor(hours / 24)}d ago`
    }

    const formatNextRefresh = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins}:${secs.toString().padStart(2, '0')}`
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
                                        <h1 className="text-3xl font-bold text-foreground">Executive Summary</h1>
                                        <span className="px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full border border-primary/20">
                                            v2.0 Enterprise
                                        </span>
                                    </div>
                                    <p className="text-gray-600 dark:text-gray-400">Strategic AI operations dashboard for executive decision-making</p>
                                </div>

                                <div className="flex items-center gap-3">
                                    {/* Sync Timer */}
                                    <div className="flex items-center gap-2 px-3 py-1.5 bg-card rounded-lg border border-border shadow-sm">
                                        <Clock className="w-4 h-4 text-muted-foreground" />
                                        <div className="text-xs">
                                            <div className="text-muted-foreground">Next refresh</div>
                                            <div className="text-foreground font-mono">{formatNextRefresh(nextRefreshIn)}</div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 px-3 py-1.5 bg-card rounded-lg border border-border shadow-sm">
                                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                        <span className="text-sm text-foreground">Live</span>
                                    </div>

                                    <button
                                        onClick={handleDetailedSync}
                                        disabled={isSyncing}
                                        className="px-4 py-2 bg-card text-foreground border border-border rounded-lg hover:bg-accent transition-colors font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                                    >
                                        <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                                        {isSyncing ? 'Syncing...' : 'Sync Now'}
                                    </button>
                                </div>
                            </div>

                            {/* Last synced info */}
                            {lastSyncTime && (
                                <div className="text-xs text-muted-foreground">
                                    Last synced: {formatTimeAgo(lastSyncTime)}
                                </div>
                            )}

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
                                <Link
                                    href="/settings/api-keys"
                                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors inline-flex items-center gap-2 shadow-md"
                                >
                                    <Settings className="w-4 h-4" />
                                    Configure API Keys
                                </Link>
                            </motion.div>
                        ) : (
                            <>
                                {/* Stats Bar - Clean metrics */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 }}
                                    className="bg-card rounded-xl border border-border p-4 shadow-sm"
                                >
                                    <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-border">
                                        <div className="px-4 py-2 text-center">
                                            <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm mb-1">
                                                <DollarSign className="w-4 h-4" />
                                                Total Spend
                                            </div>
                                            <div className="text-2xl font-bold text-foreground">
                                                ${executiveMetrics.totalSpend < 1000
                                                    ? executiveMetrics.totalSpend.toFixed(2)
                                                    : (executiveMetrics.totalSpend / 1000).toFixed(1) + 'K'}
                                            </div>
                                        </div>
                                        <div className="px-4 py-2 text-center">
                                            <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm mb-1">
                                                <Activity className="w-4 h-4" />
                                                Requests
                                            </div>
                                            <div className="text-2xl font-bold text-foreground">
                                                {providers.reduce((sum: number, p: any) => sum + (p.requests || 0), 0).toLocaleString()}
                                            </div>
                                        </div>
                                        <div className="px-4 py-2 text-center">
                                            <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm mb-1">
                                                <Zap className="w-4 h-4" />
                                                Tokens
                                            </div>
                                            <div className="text-2xl font-bold text-foreground">
                                                {(() => {
                                                    const totalTokens = providers.reduce((sum: number, p: any) => sum + (p.tokens || 0), 0)
                                                    return totalTokens < 1000
                                                        ? totalTokens.toLocaleString()
                                                        : (totalTokens / 1000).toFixed(0) + 'K'
                                                })()}
                                            </div>
                                        </div>
                                        <div className="px-4 py-2 text-center">
                                            <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm mb-1">
                                                <Layers className="w-4 h-4" />
                                                Providers
                                            </div>
                                            <div className="text-2xl font-bold text-foreground">
                                                {providers.filter((p: any) => p.status === 'active').length} / {providers.length}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Charts Row */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.15 }}
                                    className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6"
                                >
                                    {/* Usage Trend Chart */}
                                    <div className="lg:col-span-2 bg-card rounded-xl border border-border p-6 shadow-sm">
                                        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
                                            <TrendingUp className="w-4 h-4 text-indigo-500" />
                                            Usage Trend
                                        </h3>
                                        <ResponsiveContainer width="100%" height={200}>
                                            <AreaChart data={dashboardData?.usageHistory || []}>
                                                <defs>
                                                    <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                                                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                                                <XAxis
                                                    dataKey="name"
                                                    stroke="#9CA3AF"
                                                    tick={{ fill: '#9CA3AF', fontSize: 10 }}
                                                />
                                                <YAxis
                                                    stroke="#9CA3AF"
                                                    tick={{ fill: '#9CA3AF', fontSize: 10 }}
                                                    tickFormatter={(value) => `$${value}`}
                                                />
                                                <Tooltip
                                                    contentStyle={{
                                                        backgroundColor: '#1f2937',
                                                        border: '1px solid #374151',
                                                        borderRadius: '8px',
                                                        color: '#f9fafb',
                                                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)'
                                                    }}
                                                    labelStyle={{ color: '#9ca3af', marginBottom: '4px' }}
                                                    itemStyle={{ color: '#f9fafb' }}
                                                    formatter={(value: number) => [`$${value.toFixed(2)}`, 'Cost']}
                                                />
                                                <Area
                                                    type="monotone"
                                                    dataKey="cost"
                                                    stroke="#8b5cf6"
                                                    fillOpacity={1}
                                                    fill="url(#colorCost)"
                                                />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>

                                    {/* Provider Share Chart */}
                                    <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
                                        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
                                            <PieChart className="w-4 h-4 text-indigo-500" />
                                            Provider Share
                                        </h3>
                                        <ResponsiveContainer width="100%" height={150}>
                                            <ReChartPie>
                                                <Pie
                                                    data={providers.map((p: any) => ({
                                                        name: p.name,
                                                        value: p.spend || 0
                                                    }))}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={40}
                                                    outerRadius={60}
                                                    paddingAngle={5}
                                                    dataKey="value"
                                                >
                                                    {providers.map((provider: any, index: number) => (
                                                        <Cell key={`cell-${index}`} fill={PROVIDER_COLORS[provider.id] || '#6b7280'} />
                                                    ))}
                                                </Pie>
                                                <Tooltip
                                                    contentStyle={{
                                                        backgroundColor: '#1f2937',
                                                        border: '1px solid #374151',
                                                        borderRadius: '8px',
                                                        color: '#f9fafb',
                                                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)'
                                                    }}
                                                    labelStyle={{ color: '#9ca3af', marginBottom: '4px' }}
                                                    itemStyle={{ color: '#f9fafb' }}
                                                    formatter={(value: number) => [`$${value.toFixed(2)}`, 'Spend']}
                                                />
                                            </ReChartPie>
                                        </ResponsiveContainer>
                                        <div className="space-y-1 mt-2">
                                            {providers.slice(0, 4).map((provider: any) => (
                                                <div key={provider.id} className="flex items-center justify-between text-xs">
                                                    <div className="flex items-center gap-2">
                                                        <div
                                                            className="w-2 h-2 rounded-full"
                                                            style={{ backgroundColor: PROVIDER_COLORS[provider.id] || '#6b7280' }}
                                                        />
                                                        <span className="text-muted-foreground capitalize">{provider.name}</span>
                                                    </div>
                                                    <span className="text-foreground font-medium">${(provider.spend || 0).toFixed(2)}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Provider Status - Enhanced */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                    className="mt-6"
                                >
                                    <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
                                        <div className="flex items-center justify-between mb-6">
                                            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                                                <Globe className="w-5 h-5 text-indigo-500" />
                                                Provider Status & API Capabilities
                                            </h3>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-muted-foreground hidden sm:inline">
                                                    {providers.length} configured ·
                                                </span>
                                                <Link href="/limitations" className="text-xs text-indigo-500 hover:text-indigo-400 hover:underline flex items-center gap-1">
                                                    View API Limitations <ExternalLink className="w-3 h-3" />
                                                </Link>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {providers.length > 0 ? providers.map((provider: any) => {
                                                // Provider API capability info
                                                const getProviderInfo = (id: string) => {
                                                    switch (id.toLowerCase()) {
                                                        case 'openai':
                                                            return {
                                                                hasUsageApi: true,
                                                                apiType: 'Costs API',
                                                                frequency: 'Daily batches',
                                                                requirement: "Needs 'api.usage.read' permission",
                                                                consoleUrl: 'platform.openai.com'
                                                            }
                                                        case 'anthropic':
                                                        case 'claude':
                                                            return {
                                                                hasUsageApi: true,
                                                                apiType: 'Admin API',
                                                                frequency: 'Daily batches',
                                                                requirement: 'Needs Admin API key (not regular key)',
                                                                consoleUrl: 'console.anthropic.com'
                                                            }
                                                        case 'google':
                                                        case 'gemini':
                                                            return {
                                                                hasUsageApi: false,
                                                                apiType: 'No Usage API',
                                                                frequency: 'Request tracking only',
                                                                requirement: 'Use Google Cloud Console for billing',
                                                                consoleUrl: 'console.cloud.google.com'
                                                            }
                                                        case 'xai':
                                                        case 'grok':
                                                            return {
                                                                hasUsageApi: false,
                                                                apiType: 'No Usage API',
                                                                frequency: 'Request tracking only',
                                                                requirement: 'Use xAI Console for billing',
                                                                consoleUrl: 'console.x.ai'
                                                            }
                                                        case 'perplexity':
                                                            return {
                                                                hasUsageApi: false,
                                                                apiType: 'No Usage API',
                                                                frequency: 'Request tracking only',
                                                                requirement: 'Use Perplexity dashboard',
                                                                consoleUrl: 'perplexity.ai'
                                                            }
                                                        case 'mistral':
                                                            return {
                                                                hasUsageApi: false,
                                                                apiType: 'No Usage API',
                                                                frequency: 'Request tracking only',
                                                                requirement: 'Use Mistral console',
                                                                consoleUrl: 'console.mistral.ai'
                                                            }
                                                        default:
                                                            return {
                                                                hasUsageApi: false,
                                                                apiType: 'Unknown',
                                                                frequency: 'N/A',
                                                                requirement: 'Check provider documentation',
                                                                consoleUrl: null
                                                            }
                                                    }
                                                }

                                                const info = getProviderInfo(provider.id)

                                                return (
                                                    <div key={provider.id} className="p-4 bg-muted/30 rounded-lg border border-border">
                                                        <div className="flex items-start justify-between mb-3">
                                                            <div className="flex items-center gap-3">
                                                                {getAIProviderLogo(provider.id, 'w-10 h-10')}
                                                                <div>
                                                                    <h4 className="text-foreground font-semibold capitalize">{provider.name}</h4>
                                                                    <div className="flex items-center gap-2 mt-0.5">
                                                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(provider.status)}`}>
                                                                            {provider.status}
                                                                        </span>
                                                                        {info.hasUsageApi ? (
                                                                            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-500/20 text-green-400">
                                                                                {info.apiType}
                                                                            </span>
                                                                        ) : (
                                                                            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-500/20 text-yellow-400">
                                                                                {info.apiType}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="text-right">
                                                                <div className="text-foreground font-bold">${(provider.spend || 0).toFixed(2)}</div>
                                                                <div className="text-xs text-muted-foreground">{provider.requests || 0} req</div>
                                                            </div>
                                                        </div>

                                                        <div className="space-y-2 text-xs">
                                                            <div className="flex items-center justify-between">
                                                                <span className="text-muted-foreground">Last synced:</span>
                                                                <span className="text-foreground font-medium">
                                                                    {provider.lastSyncedAt ? formatTimeAgo(provider.lastSyncedAt) : 'Never'}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center justify-between">
                                                                <span className="text-muted-foreground">Sync frequency:</span>
                                                                <span className="text-foreground">{info.frequency}</span>
                                                            </div>
                                                            {!info.hasUsageApi && (
                                                                <div className="mt-2 p-2 bg-yellow-500/10 rounded border border-yellow-500/20">
                                                                    <p className="text-yellow-400 text-xs">
                                                                        ⚠️ {info.requirement}
                                                                    </p>
                                                                    {info.consoleUrl && (
                                                                        <a
                                                                            href={`https://${info.consoleUrl}`}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer"
                                                                            className="text-primary text-xs hover:underline mt-1 inline-block"
                                                                        >
                                                                            Open {info.consoleUrl} →
                                                                        </a>
                                                                    )}
                                                                </div>
                                                            )}
                                                            {info.hasUsageApi && provider.status === 'pending' && (
                                                                <div className="mt-2 p-2 bg-blue-500/10 rounded border border-blue-500/20">
                                                                    <p className="text-blue-400 text-xs">
                                                                        ℹ️ {info.requirement}
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )
                                            }) : (
                                                <div className="col-span-2 text-center py-8 text-muted-foreground">
                                                    <Globe className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                                    <p>No providers connected</p>
                                                    <Link href="/settings/api-keys" className="text-primary text-sm hover:underline">
                                                        Add API Keys →
                                                    </Link>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Top Departments */}
                                {teamMetrics.topDepartments?.length > 0 && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.3 }}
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

                                {/* Recent API Calls */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.4 }}
                                    className="mt-6"
                                >
                                    <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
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
                                    </div>
                                </motion.div>
                            </>
                        )}

                    </div>
                </div>
            </div>
        </>
    )
}

interface SummaryClientProps {
    initialSession?: Session | null
}

export default function SummaryClient({ initialSession }: SummaryClientProps) {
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

    return <SummaryContent />
}
