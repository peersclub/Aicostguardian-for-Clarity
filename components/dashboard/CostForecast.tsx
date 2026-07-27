import { motion } from 'framer-motion'
import {
    TrendingUp,
    Calendar,
    AlertTriangle,
    ArrowRight
} from 'lucide-react'
import { ForecastDataPoint } from '@/types/dashboard'
import { getStatusColor } from '@/lib/utils/dashboard'

interface CostForecastProps {
    forecastData: ForecastDataPoint[]
}

export function CostForecast({ forecastData }: CostForecastProps) {
    const currentMonth = forecastData.find(d => d.status === 'actual')
    const projectedMonth = forecastData.find(d => d.status === 'projected')

    // Calculate percentage difference
    const percentDiff = currentMonth && projectedMonth
        ? ((projectedMonth.spend - currentMonth.spend) / currentMonth.spend) * 100
        : 0

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 p-6 rounded-2xl bg-gray-900/50 border border-gray-800/50 backdrop-blur-xl">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-violet-400" />
                            Cost Projection
                        </h3>
                        <div className="flex items-center gap-2 text-sm">
                            <span className="flex items-center gap-1.5 text-gray-400">
                                <div className="w-2 h-2 rounded-full bg-violet-500" /> Actual
                            </span>
                            <span className="flex items-center gap-1.5 text-gray-400">
                                <div className="w-2 h-2 rounded-full bg-violet-500/30 border border-violet-500 border-dashed" /> Projected
                            </span>
                        </div>
                    </div>

                    <div className="h-64 flex items-end justify-between gap-2">
                        {forecastData.map((point, index) => (
                            <div key={point.period} className="flex-1 flex flex-col justify-end group">
                                <div className="relative w-full flex flex-col justify-end items-center">
                                    <motion.div
                                        initial={{ height: 0 }}
                                        animate={{ height: `${(point.spend / 60000) * 100}%` }}
                                        transition={{ duration: 0.5, delay: index * 0.1 }}
                                        className={`w-full rounded-t-lg transition-all ${point.status === 'actual' ? 'bg-violet-500 group-hover:bg-violet-400' :
                                                point.status === 'projected' ? 'bg-violet-500/30 border-t-2 border-x-2 border-violet-500 border-dashed' :
                                                    'bg-gray-800'
                                            }`}
                                    />
                                    <div className="absolute -top-8 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-800 text-xs text-white px-2 py-1 rounded border border-gray-700 whitespace-nowrap z-10">
                                        ${point.spend.toLocaleString()}
                                    </div>
                                </div>
                                <div className="text-xs text-gray-500 text-center mt-2 font-medium">
                                    {point.period}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="space-y-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-6 rounded-2xl bg-gray-900/50 border border-gray-800/50 backdrop-blur-xl"
                    >
                        <h3 className="text-gray-400 font-medium mb-2 flex items-center gap-2">
                            <Calendar className="w-4 h-4" /> End of Month Projection
                        </h3>
                        <div className="flex items-end gap-3 mb-4">
                            <span className="text-4xl font-bold text-white">
                                ${projectedMonth?.spend.toLocaleString()}
                            </span>
                            <span className={`text-sm mb-1 font-medium ${percentDiff > 0 ? 'text-red-400' : 'text-green-400'}`}>
                                {percentDiff > 0 ? '+' : ''}{percentDiff.toFixed(1)}%
                            </span>
                        </div>
                        <div className={`p-3 rounded-xl border text-sm ${percentDiff > 10 ? 'bg-red-500/10 border-red-500/20 text-red-200' :
                                'bg-green-500/10 border-green-500/20 text-green-200'
                            }`}>
                            {percentDiff > 10
                                ? "Warning: Projected to exceed budget by month end based on current usage trends."
                                : "On Track: Usage is within expected limits for this billing cycle."}
                        </div>
                    </motion.div>

                    <div className="p-6 rounded-2xl bg-gray-900/50 border border-gray-800/50 backdrop-blur-xl">
                        <h3 className="text-lg font-semibold text-white mb-4">Budget Alerts</h3>
                        <div className="space-y-3">
                            {[
                                { name: 'Marketing Team', status: 'over-budget', amount: '102%' },
                                { name: 'Engineering', status: 'on-track', amount: '85%' },
                                { name: 'Data Science', status: 'on-track', amount: '78%' }
                            ].map((dept) => (
                                <div key={dept.name} className="flex items-center justify-between p-3 rounded-lg bg-gray-800/30 border border-gray-700/30">
                                    <div className="flex items-center gap-3">
                                        {dept.status === 'over-budget' ? (
                                            <AlertTriangle className="w-4 h-4 text-red-400" />
                                        ) : (
                                            <div className="w-4 h-4 rounded-full border-2 border-green-500/50" />
                                        )}
                                        <span className="text-sm text-gray-300">{dept.name}</span>
                                    </div>
                                    <span className={`text-sm font-medium px-2 py-0.5 rounded ${getStatusColor(dept.status)}`}>
                                        {dept.amount}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <button className="w-full mt-4 py-2 text-sm text-violet-400 hover:text-violet-300 border border-violet-500/20 hover:border-violet-500/40 rounded-lg transition-all flex items-center justify-center gap-2">
                            Manage Budgets <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
