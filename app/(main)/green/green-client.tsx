'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Session } from 'next-auth'
import { motion } from 'framer-motion'
import Link from 'next/link'
import {
    Leaf,
    TreePine,
    Car,
    Smartphone,
    Activity,
    TrendingDown,
    TrendingUp,
    Zap,
    RefreshCw,
    ArrowLeft
} from 'lucide-react'
import { getAIProviderLogo } from '@/components/ui/ai-logos'
import { GlobalProgressBar } from '@/components/ui/GlobalProgressBar'

interface Co2Stats {
    totalCo2Grams: number
    totalEnergyKwh: number
    co2SavedGrams: number
    queryCount: number
    tokenCount: number
    equivalents?: {
        trees: number
        kmDriving: number
        phoneCharges: number
    }
    providerBreakdown?: Record<string, number>
}

function GreenContent() {
    const { data: session } = useSession()
    const [stats, setStats] = useState<Co2Stats | null>(null)
    const [loading, setLoading] = useState(true)
    const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('monthly')

    useEffect(() => {
        fetchCo2Stats()
    }, [session?.user?.id, period])

    const fetchCo2Stats = async () => {
        if (!session?.user?.id) return

        try {
            setLoading(true)
            const response = await fetch(
                `/api/co2?level=user&id=${session.user.id}&period=${period}`
            )
            if (response.ok) {
                const data = await response.json()
                setStats(data)
            }
        } catch (error) {
            console.error('Failed to fetch CO2 stats:', error)
        } finally {
            setLoading(false)
        }
    }

    const formatCo2 = (grams: number) => {
        if (grams < 1000) return { value: grams.toFixed(1), unit: 'g' }
        if (grams < 1000000) return { value: (grams / 1000).toFixed(2), unit: 'kg' }
        return { value: (grams / 1000000).toFixed(2), unit: 't' }
    }

    const formatEnergy = (kwh: number) => {
        if (kwh < 1) return { value: (kwh * 1000).toFixed(1), unit: 'Wh' }
        if (kwh < 1000) return { value: kwh.toFixed(2), unit: 'kWh' }
        return { value: (kwh / 1000).toFixed(2), unit: 'MWh' }
    }

    const co2 = stats ? formatCo2(stats.totalCo2Grams) : { value: '0', unit: 'g' }
    const energy = stats ? formatEnergy(stats.totalEnergyKwh) : { value: '0', unit: 'Wh' }
    const saved = stats ? formatCo2(stats.co2SavedGrams) : { value: '0', unit: 'g' }

    const trend = stats && stats.co2SavedGrams > 0 ? 'down' : 'up'
    const trendPercentage = stats && stats.totalCo2Grams > 0
        ? ((stats.co2SavedGrams / (stats.totalCo2Grams + stats.co2SavedGrams)) * 100).toFixed(1)
        : '0'

    return (
        <>
            <GlobalProgressBar isLoading={loading} />
            <div className="min-h-screen bg-surface-0 relative overflow-hidden transition-colors duration-300">
                {/* Background */}
                <div className="absolute inset-0">
                    <div className="absolute inset-0 bg-gradient-to-br from-green-900/10 via-transparent to-emerald-900/10 dark:from-green-900/20 dark:via-black dark:to-emerald-900/20" />
                    <div className="absolute top-0 right-0 w-96 h-96 bg-green-600/10 rounded-full blur-3xl animate-pulse" />
                    <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl animate-pulse delay-1000" />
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
                                    <Link href="/summary" className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-sm mb-2">
                                        <ArrowLeft className="w-4 h-4" />
                                        Back to Summary
                                    </Link>
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="p-2 bg-green-500/20 rounded-lg">
                                            <Leaf className="w-6 h-6 text-green-500" />
                                        </div>
                                        <h1 className="text-3xl font-bold text-foreground">Environmental Impact</h1>
                                    </div>
                                    <p className="text-secondary">Track your AI carbon footprint and energy consumption</p>
                                </div>

                                <div className="flex items-center gap-3">
                                    {/* Period Selector */}
                                    <div className="flex bg-card rounded-lg border border-border p-1">
                                        {(['daily', 'weekly', 'monthly'] as const).map((p) => (
                                            <button
                                                key={p}
                                                onClick={() => setPeriod(p)}
                                                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors capitalize ${period === p
                                                        ? 'bg-green-500 text-white'
                                                        : 'text-muted-foreground hover:text-foreground'
                                                    }`}
                                            >
                                                {p}
                                            </button>
                                        ))}
                                    </div>

                                    <button
                                        onClick={fetchCo2Stats}
                                        className="p-2 bg-card text-foreground border border-border rounded-lg hover:bg-accent transition-colors"
                                    >
                                        <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>

                        {loading ? (
                            <div className="flex items-center justify-center py-20">
                                <RefreshCw className="w-12 h-12 text-green-500 animate-spin" />
                            </div>
                        ) : (
                            <>
                                {/* Main CO2 Stats */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 }}
                                    className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6"
                                >
                                    {/* Carbon Footprint */}
                                    <div className="bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-900/50 dark:to-emerald-800/50 backdrop-blur-xl rounded-2xl border border-green-200 dark:border-green-500/30 p-6">
                                        <div className="flex items-center gap-2 mb-4">
                                            <Leaf className="w-5 h-5 text-green-600" />
                                            <span className="text-green-700 dark:text-green-300 text-sm font-medium">Carbon Footprint</span>
                                        </div>
                                        <div className="flex items-baseline gap-2 mb-2">
                                            <span className="text-4xl font-bold text-green-900 dark:text-white">{co2.value}</span>
                                            <span className="text-lg text-green-700 dark:text-green-300">{co2.unit} CO₂</span>
                                            {trend === 'down' ? (
                                                <div className="flex items-center gap-1 text-green-600 text-sm ml-2">
                                                    <TrendingDown className="w-4 h-4" />
                                                    <span>{trendPercentage}%</span>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-1 text-red-600 text-sm ml-2">
                                                    <TrendingUp className="w-4 h-4" />
                                                    <span>{trendPercentage}%</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="text-sm text-green-700 dark:text-green-300">
                                            {stats?.queryCount || 0} queries • {(stats?.tokenCount || 0).toLocaleString()} tokens
                                        </div>
                                    </div>

                                    {/* Energy Used */}
                                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/50 dark:to-blue-800/50 backdrop-blur-xl rounded-2xl border border-blue-200 dark:border-blue-500/30 p-6">
                                        <div className="flex items-center gap-2 mb-4">
                                            <Zap className="w-5 h-5 text-blue-600" />
                                            <span className="text-blue-700 dark:text-blue-300 text-sm font-medium">Energy Consumed</span>
                                        </div>
                                        <div className="flex items-baseline gap-2 mb-2">
                                            <span className="text-4xl font-bold text-blue-900 dark:text-white">{energy.value}</span>
                                            <span className="text-lg text-blue-700 dark:text-blue-300">{energy.unit}</span>
                                        </div>
                                        <div className="text-sm text-blue-700 dark:text-blue-300">
                                            Power consumption from AI processing
                                        </div>
                                    </div>

                                    {/* CO2 Saved */}
                                    <div className="bg-gradient-to-br from-emerald-50 to-teal-100 dark:from-emerald-900/50 dark:to-teal-800/50 backdrop-blur-xl rounded-2xl border border-emerald-200 dark:border-emerald-500/30 p-6">
                                        <div className="flex items-center gap-2 mb-4">
                                            <Activity className="w-5 h-5 text-emerald-600" />
                                            <span className="text-emerald-700 dark:text-emerald-300 text-sm font-medium">CO₂ Saved</span>
                                        </div>
                                        <div className="flex items-baseline gap-2 mb-2">
                                            <span className="text-4xl font-bold text-emerald-900 dark:text-white">{saved.value}</span>
                                            <span className="text-lg text-emerald-700 dark:text-emerald-300">{saved.unit}</span>
                                        </div>
                                        <div className="text-sm text-emerald-700 dark:text-emerald-300">
                                            Through efficient model choices
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Environmental Equivalents */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                    className="bg-card rounded-2xl border border-border p-6 mb-6"
                                >
                                    <h3 className="text-lg font-semibold text-foreground mb-6">Environmental Impact Equivalents</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div className="flex items-center gap-4 p-4 bg-muted/30 rounded-lg">
                                            <div className="p-3 bg-green-500/10 rounded-lg">
                                                <TreePine className="w-8 h-8 text-green-600" />
                                            </div>
                                            <div>
                                                <div className="text-2xl font-bold text-foreground">
                                                    {(stats?.equivalents?.trees || 0).toFixed(1)}
                                                </div>
                                                <div className="text-sm text-muted-foreground">Tree days to absorb</div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4 p-4 bg-muted/30 rounded-lg">
                                            <div className="p-3 bg-blue-500/10 rounded-lg">
                                                <Car className="w-8 h-8 text-blue-600" />
                                            </div>
                                            <div>
                                                <div className="text-2xl font-bold text-foreground">
                                                    {(stats?.equivalents?.kmDriving || 0).toFixed(1)} km
                                                </div>
                                                <div className="text-sm text-muted-foreground">Driving equivalent</div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4 p-4 bg-muted/30 rounded-lg">
                                            <div className="p-3 bg-purple-500/10 rounded-lg">
                                                <Smartphone className="w-8 h-8 text-purple-600" />
                                            </div>
                                            <div>
                                                <div className="text-2xl font-bold text-foreground">
                                                    {(stats?.equivalents?.phoneCharges || 0).toFixed(0)}×
                                                </div>
                                                <div className="text-sm text-muted-foreground">Phone charges</div>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Provider Breakdown */}
                                {stats?.providerBreakdown && Object.keys(stats.providerBreakdown).length > 0 && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.3 }}
                                        className="bg-card rounded-2xl border border-border p-6"
                                    >
                                        <h3 className="text-lg font-semibold text-foreground mb-6">CO₂ Emissions by Provider</h3>
                                        <div className="space-y-4">
                                            {Object.entries(stats.providerBreakdown)
                                                .sort(([, a], [, b]) => b - a)
                                                .map(([provider, co2Grams]) => {
                                                    const percentage = stats.totalCo2Grams > 0
                                                        ? (co2Grams / stats.totalCo2Grams) * 100
                                                        : 0
                                                    const formatted = formatCo2(co2Grams)
                                                    return (
                                                        <div key={provider} className="flex items-center gap-4">
                                                            <div className="w-10">
                                                                {getAIProviderLogo(provider, 'w-8 h-8')}
                                                            </div>
                                                            <div className="flex-1">
                                                                <div className="flex items-center justify-between mb-1">
                                                                    <span className="text-foreground font-medium capitalize">{provider}</span>
                                                                    <span className="text-muted-foreground text-sm">
                                                                        {formatted.value} {formatted.unit}
                                                                    </span>
                                                                </div>
                                                                <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                                                                    <div
                                                                        className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full transition-all"
                                                                        style={{ width: `${percentage}%` }}
                                                                    />
                                                                </div>
                                                            </div>
                                                            <div className="w-16 text-right text-muted-foreground text-sm">
                                                                {percentage.toFixed(1)}%
                                                            </div>
                                                        </div>
                                                    )
                                                })}
                                        </div>
                                    </motion.div>
                                )}
                            </>
                        )}

                    </div>
                </div>
            </div>
        </>
    )
}

interface GreenClientProps {
    initialSession?: Session | null
}

export default function GreenClient({ initialSession }: GreenClientProps) {
    const { data: session, status } = useSession()
    const activeSession = session || initialSession

    if (status === 'loading' && !initialSession) {
        return (
            <div className="min-h-screen bg-surface-0 flex items-center justify-center">
                <div className="text-green-500">Loading...</div>
            </div>
        )
    }

    if (!activeSession) {
        return null
    }

    return <GreenContent />
}
