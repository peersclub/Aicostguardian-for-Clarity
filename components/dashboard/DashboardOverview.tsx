import { motion } from 'framer-motion'
import {
    TrendingUp,
    TrendingDown,
    DollarSign,
    Zap,
    AlertTriangle,
    CheckCircle,
    ArrowUpRight,
    ArrowDownRight,
    Eye,
    PieChart,
    Globe,
    Clock,
    Star,
    Lightbulb,
    Filter,
    Calendar,
    Bell,
    ChevronRight,
    ExternalLink,
    Leaf,
    TreePine
} from 'lucide-react'
import { ExecutiveMetrics, BusinessInsight, ProviderMetric, DepartmentMetric } from '@/types/dashboard'
import { getPriorityColor } from '@/lib/utils/dashboard'
import { Co2InfoBanner } from '@/components/co2/Co2InfoBanner'
import { LiveCo2Counter } from '@/components/co2/LiveCo2Counter'

interface DashboardOverviewProps {
    executiveMetrics: ExecutiveMetrics
    co2Saved: number
    businessInsights: BusinessInsight[]
    providers: ProviderMetric[]
    departments: DepartmentMetric[]
}

export function DashboardOverview({
    executiveMetrics,
    co2Saved,
    businessInsights,
    providers,
    departments
}: DashboardOverviewProps) {
    return (
        <div className="space-y-6">
            {/* Executive KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="p-6 rounded-2xl bg-gray-900/50 border border-gray-800/50 backdrop-blur-xl hover:bg-gray-900/80 transition-all group"
                >
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 group-hover:bg-violet-500/20 transition-colors">
                            <DollarSign className="w-6 h-6" />
                        </div>
                        <span className={`flex items-center text-sm font-medium ${executiveMetrics.spendChange > 0 ? 'text-red-400' : 'text-green-400'}`}>
                            {executiveMetrics.spendChange > 0 ? '+' : ''}{executiveMetrics.spendChange}%
                            {executiveMetrics.spendChange > 0 ? <ArrowUpRight className="w-4 h-4 ml-1" /> : <ArrowDownRight className="w-4 h-4 ml-1" />}
                        </span>
                    </div>
                    <h3 className="text-gray-400 text-sm font-medium">Total Spend</h3>
                    <p className="text-3xl font-bold text-white mt-1">${executiveMetrics.totalSpend.toLocaleString()}</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="p-6 rounded-2xl bg-gray-900/50 border border-gray-800/50 backdrop-blur-xl hover:bg-gray-900/80 transition-all group"
                >
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 group-hover:bg-blue-500/20 transition-colors">
                            <Zap className="w-6 h-6" />
                        </div>
                        <span className={`flex items-center text-sm font-medium ${executiveMetrics.roiChange > 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {executiveMetrics.roiChange > 0 ? '+' : ''}{executiveMetrics.roiChange}%
                            {executiveMetrics.roiChange > 0 ? <ArrowUpRight className="w-4 h-4 ml-1" /> : <ArrowDownRight className="w-4 h-4 ml-1" />}
                        </span>
                    </div>
                    <h3 className="text-gray-400 text-sm font-medium">AI ROI</h3>
                    <p className="text-3xl font-bold text-white mt-1">{executiveMetrics.roi}x</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="p-6 rounded-2xl bg-gradient-to-br from-emerald-900/30 to-green-900/20 border border-emerald-500/30 backdrop-blur-xl hover:from-emerald-900/40 hover:to-green-900/30 transition-all group"
                >
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500/20 transition-colors">
                            <Globe className="w-6 h-6" />
                        </div>
                        <span className="flex items-center text-sm font-medium text-green-400">
                            +12%
                            <ArrowUpRight className="w-4 h-4 ml-1" />
                        </span>
                    </div>
                    <h3 className="text-gray-400 text-sm font-medium">CO₂ Saved</h3>
                    <p className="text-3xl font-bold text-white mt-1">{co2Saved}kg CO₂</p>
                    <p className="text-xs text-gray-400 mt-1">vs. using GPT-4 for all queries</p>
                    <div className="mt-3 pt-3 border-t border-emerald-500/20">
                        <div className="flex items-center gap-1.5 text-xs text-emerald-300">
                            <Leaf className="w-3.5 h-3.5" />
                            <span>≈ {(co2Saved * 1000 / 120).toFixed(0)}km driving avoided</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-emerald-300 mt-1">
                            <TreePine className="w-3.5 h-3.5" />
                            <span>≈ {(co2Saved / 21.77).toFixed(1)} trees for a year</span>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="p-6 rounded-2xl bg-gray-900/50 border border-gray-800/50 backdrop-blur-xl hover:bg-gray-900/80 transition-all group"
                >
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 group-hover:bg-purple-500/20 transition-colors">
                            <Eye className="w-6 h-6" />
                        </div>
                        <span className={`flex items-center text-sm font-medium ${executiveMetrics.userChange > 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {executiveMetrics.userChange > 0 ? '+' : ''}{executiveMetrics.userChange}%
                            {executiveMetrics.userChange > 0 ? <ArrowUpRight className="w-4 h-4 ml-1" /> : <ArrowDownRight className="w-4 h-4 ml-1" />}
                        </span>
                    </div>
                    <h3 className="text-gray-400 text-sm font-medium">Active Users</h3>
                    <p className="text-3xl font-bold text-white mt-1">{executiveMetrics.activeUsers}</p>
                </motion.div>
            </div>

            {/* Live CO2 Counter and Info Banner */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <LiveCo2Counter className="lg:col-span-1" />
                <div className="lg:col-span-2">
                    <Co2InfoBanner />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Strategic Insights */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="lg:col-span-2 p-6 rounded-2xl bg-gray-900/50 border border-gray-800/50 backdrop-blur-xl"
                >
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                            <Lightbulb className="w-5 h-5 text-yellow-400" />
                            Strategic Insights
                        </h3>
                        <button className="text-sm text-violet-400 hover:text-violet-300 transition-colors">
                            View All
                        </button>
                    </div>
                    <div className="space-y-4">
                        {businessInsights.slice(0, 3).map((insight, index) => (
                            <div
                                key={index}
                                className="p-4 rounded-xl bg-gray-800/30 border border-gray-700/30 hover:bg-gray-800/50 transition-all group cursor-pointer"
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-2">
                                        <span className={`px-2 py-1 rounded-lg text-xs font-medium border ${getPriorityColor(insight.priority)}`}>
                                            {insight.priority.toUpperCase()}
                                        </span>
                                        <span className="text-gray-400 text-xs flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {insight.timeframe}
                                        </span>
                                    </div>
                                    <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-white transition-colors" />
                                </div>
                                <h4 className="text-white font-medium mb-1 group-hover:text-violet-300 transition-colors">
                                    {insight.title}
                                </h4>
                                <p className="text-sm text-gray-400 mb-3">
                                    {insight.description}
                                </p>
                                <div className="flex items-center gap-4 text-xs">
                                    <span className="text-green-400 bg-green-500/10 px-2 py-1 rounded-lg border border-green-500/20">
                                        Impact: {insight.impact}
                                    </span>
                                    <span className="text-blue-400 bg-blue-500/10 px-2 py-1 rounded-lg border border-blue-500/20">
                                        Action: {insight.action}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* Provider Performance */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                    className="p-6 rounded-2xl bg-gray-900/50 border border-gray-800/50 backdrop-blur-xl"
                >
                    <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                        <PieChart className="w-5 h-5 text-violet-400" />
                        Provider Spend
                    </h3>
                    <div className="space-y-6">
                        {providers.map((provider) => (
                            <div key={provider.name} className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-300 font-medium">{provider.name}</span>
                                    <span className="text-white font-bold">${provider.spend.toLocaleString()}</span>
                                </div>
                                <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${provider.share}%` }}
                                        transition={{ duration: 1, delay: 0.5 }}
                                        className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full"
                                    />
                                </div>
                                <div className="flex justify-between text-xs text-gray-500">
                                    <span>{provider.share}% of total</span>
                                    <span className={provider.trend === 'up' ? 'text-red-400' : 'text-green-400'}>
                                        {provider.trend === 'up' ? '↑' : '↓'} {provider.change}%
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Department Performance */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="p-6 rounded-2xl bg-gray-900/50 border border-gray-800/50 backdrop-blur-xl"
            >
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Building2 className="w-5 h-5 text-blue-400" />
                        Department Performance
                    </h3>
                    <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                        <Filter className="w-4 h-4 text-gray-400" />
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-left border-b border-gray-800">
                                <th className="pb-4 text-sm font-medium text-gray-400">Department</th>
                                <th className="pb-4 text-sm font-medium text-gray-400">Spend</th>
                                <th className="pb-4 text-sm font-medium text-gray-400">Budget</th>
                                <th className="pb-4 text-sm font-medium text-gray-400">Utilization</th>
                                <th className="pb-4 text-sm font-medium text-gray-400">Users</th>
                                <th className="pb-4 text-sm font-medium text-gray-400">Top Model</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {departments.map((dept) => (
                                <tr key={dept.name} className="border-b border-gray-800/50 hover:bg-gray-800/20 transition-colors">
                                    <td className="py-4 text-white font-medium">{dept.name}</td>
                                    <td className="py-4 text-gray-300">${dept.spend.toLocaleString()}</td>
                                    <td className="py-4 text-gray-300">${dept.budget.toLocaleString()}</td>
                                    <td className="py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-24 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${dept.utilization > 90 ? 'bg-red-500' :
                                                            dept.utilization > 75 ? 'bg-yellow-500' : 'bg-green-500'
                                                        }`}
                                                    style={{ width: `${dept.utilization}%` }}
                                                />
                                            </div>
                                            <span className={`text-xs ${dept.utilization > 90 ? 'text-red-400' :
                                                    dept.utilization > 75 ? 'text-yellow-400' : 'text-green-400'
                                                }`}>
                                                {dept.utilization}%
                                            </span>
                                        </div>
                                    </td>
                                    <td className="py-4 text-gray-300">{dept.userCount}</td>
                                    <td className="py-4">
                                        <span className="px-2 py-1 rounded-lg bg-gray-800 text-xs text-gray-300 border border-gray-700">
                                            {dept.topModel}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    )
}

// Need to import Building2 separately or add it to the top import list if it is missing
import { Building2 } from 'lucide-react'
