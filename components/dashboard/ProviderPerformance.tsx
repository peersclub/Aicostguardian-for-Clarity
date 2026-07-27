import { motion } from 'framer-motion'
import {
    Activity,
    Server,
    Clock,
    AlertTriangle,
    CheckCircle,
    XCircle,
    BarChart3
} from 'lucide-react'
import { PerformanceMetrics } from '@/types/dashboard'
import { getStatusColor } from '@/lib/utils/dashboard'

interface ProviderPerformanceProps {
    performanceMetrics: PerformanceMetrics
}

// Helper function for provider logos (can be moved to utils if needed elsewhere)
const getAIProviderLogo = (name: string) => {
    // This is a placeholder. In a real app, you'd return an image or SVG component
    return (
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${name.includes('OpenAI') ? 'bg-green-500/20 text-green-400' :
                name.includes('Anthropic') ? 'bg-orange-500/20 text-orange-400' :
                    name.includes('Google') ? 'bg-blue-500/20 text-blue-400' :
                        'bg-gray-700 text-gray-300'
            }`}>
            {name.substring(0, 2)}
        </div>
    )
}

export function ProviderPerformance({ performanceMetrics }: ProviderPerformanceProps) {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 rounded-2xl bg-gray-900/50 border border-gray-800/50 backdrop-blur-xl"
                >
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                            <Clock className="w-5 h-5" />
                        </div>
                        <h3 className="text-gray-400 font-medium">Avg Latency</h3>
                    </div>
                    <div className="flex items-end gap-3">
                        <span className="text-3xl font-bold text-white">{performanceMetrics.latency}ms</span>
                        <span className={`text-sm mb-1 ${performanceMetrics.latencyChange < 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {performanceMetrics.latencyChange > 0 ? '+' : ''}{performanceMetrics.latencyChange}%
                        </span>
                    </div>
                    <div className="mt-4 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: '45%' }} />
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="p-6 rounded-2xl bg-gray-900/50 border border-gray-800/50 backdrop-blur-xl"
                >
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-lg bg-red-500/10 text-red-400">
                            <AlertTriangle className="w-5 h-5" />
                        </div>
                        <h3 className="text-gray-400 font-medium">Error Rate</h3>
                    </div>
                    <div className="flex items-end gap-3">
                        <span className="text-3xl font-bold text-white">{performanceMetrics.errorRate}%</span>
                        <span className={`text-sm mb-1 ${performanceMetrics.errorRateChange < 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {performanceMetrics.errorRateChange > 0 ? '+' : ''}{performanceMetrics.errorRateChange}%
                        </span>
                    </div>
                    <div className="mt-4 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full bg-red-500 rounded-full" style={{ width: '12%' }} />
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="p-6 rounded-2xl bg-gray-900/50 border border-gray-800/50 backdrop-blur-xl"
                >
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-lg bg-green-500/10 text-green-400">
                            <Activity className="w-5 h-5" />
                        </div>
                        <h3 className="text-gray-400 font-medium">Uptime</h3>
                    </div>
                    <div className="flex items-end gap-3">
                        <span className="text-3xl font-bold text-white">{performanceMetrics.uptime}%</span>
                        <span className="text-sm text-green-400 mb-1">Optimal</span>
                    </div>
                    <div className="mt-4 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full bg-green-500 rounded-full" style={{ width: '99.9%' }} />
                    </div>
                </motion.div>
            </div>

            <div className="p-6 rounded-2xl bg-gray-900/50 border border-gray-800/50 backdrop-blur-xl">
                <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                    <Server className="w-5 h-5 text-violet-400" />
                    Provider Status
                </h3>
                <div className="space-y-4">
                    {performanceMetrics.providers.map((provider, index) => (
                        <motion.div
                            key={provider.name}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="p-4 rounded-xl bg-gray-800/30 border border-gray-700/30 flex items-center justify-between group hover:bg-gray-800/50 transition-all"
                        >
                            <div className="flex items-center gap-4">
                                {getAIProviderLogo(provider.name)}
                                <div>
                                    <h4 className="text-white font-medium">{provider.name}</h4>
                                    <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-3 h-3" /> {provider.performance}ms
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <BarChart3 className="w-3 h-3" /> {provider.reliability}% success
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-6">
                                <div className="text-right hidden sm:block">
                                    <div className="text-xs text-gray-400">Cost Efficiency</div>
                                    <div className="text-sm font-medium text-white">{provider.costEfficiency}/100</div>
                                </div>
                                <div className={`px-3 py-1 rounded-lg text-xs font-medium border flex items-center gap-1.5 ${getStatusColor(provider.status)}`}>
                                    {provider.status === 'optimal' ? <CheckCircle className="w-3 h-3" /> :
                                        provider.status === 'critical' ? <XCircle className="w-3 h-3" /> :
                                            <AlertTriangle className="w-3 h-3" />}
                                    {provider.status.charAt(0).toUpperCase() + provider.status.slice(1)}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    )
}
