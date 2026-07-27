import { motion } from 'framer-motion'
import {
    Lightbulb,
    Clock,
    ChevronRight,
    ArrowRight,
    Brain,
    Shield,
    Zap,
    TrendingUp
} from 'lucide-react'
import { BusinessInsight } from '@/types/dashboard'
import { getPriorityColor } from '@/lib/utils/dashboard'

interface DashboardInsightsProps {
    businessInsights: BusinessInsight[]
}

export function DashboardInsights({ businessInsights }: DashboardInsightsProps) {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 rounded-2xl bg-gradient-to-br from-violet-500/10 to-purple-500/10 border border-violet-500/20 backdrop-blur-xl"
                >
                    <div className="p-3 rounded-xl bg-violet-500/20 w-fit mb-4">
                        <Brain className="w-6 h-6 text-violet-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">AI Optimization Score</h3>
                    <div className="flex items-end gap-2 mb-2">
                        <span className="text-4xl font-bold text-white">85</span>
                        <span className="text-sm text-green-400 mb-1 flex items-center">
                            +5% <TrendingUp className="w-3 h-3 ml-1" />
                        </span>
                    </div>
                    <p className="text-sm text-gray-400">Your organization is using AI resources efficiently. Top 15% of similar companies.</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="p-6 rounded-2xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 backdrop-blur-xl"
                >
                    <div className="p-3 rounded-xl bg-blue-500/20 w-fit mb-4">
                        <Shield className="w-6 h-6 text-blue-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">Security Score</h3>
                    <div className="flex items-end gap-2 mb-2">
                        <span className="text-4xl font-bold text-white">98</span>
                        <span className="text-sm text-green-400 mb-1 flex items-center">
                            +2% <TrendingUp className="w-3 h-3 ml-1" />
                        </span>
                    </div>
                    <p className="text-sm text-gray-400">All API keys are rotated and secure. No anomalies detected in the last 30 days.</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="p-6 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 backdrop-blur-xl"
                >
                    <div className="p-3 rounded-xl bg-emerald-500/20 w-fit mb-4">
                        <Zap className="w-6 h-6 text-emerald-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">Cost Efficiency</h3>
                    <div className="flex items-end gap-2 mb-2">
                        <span className="text-4xl font-bold text-white">92</span>
                        <span className="text-sm text-green-400 mb-1 flex items-center">
                            +8% <TrendingUp className="w-3 h-3 ml-1" />
                        </span>
                    </div>
                    <p className="text-sm text-gray-400">Model routing optimization has saved $1,240 this month compared to unoptimized usage.</p>
                </motion.div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Lightbulb className="w-5 h-5 text-yellow-400" />
                        Recommended Actions
                    </h3>
                    {businessInsights.map((insight, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="p-5 rounded-xl bg-gray-900/50 border border-gray-800/50 hover:bg-gray-800/50 transition-all group cursor-pointer"
                        >
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex items-center gap-3">
                                    <span className={`px-2 py-1 rounded-lg text-xs font-medium border ${getPriorityColor(insight.priority)}`}>
                                        {insight.priority.toUpperCase()}
                                    </span>
                                    <span className="text-gray-400 text-xs flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {insight.timeframe}
                                    </span>
                                </div>
                                <button className="p-1 rounded-lg hover:bg-gray-700/50 text-gray-400 hover:text-white transition-colors">
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                            <h4 className="text-white font-medium mb-2 group-hover:text-violet-300 transition-colors">
                                {insight.title}
                            </h4>
                            <p className="text-sm text-gray-400 mb-4">
                                {insight.description}
                            </p>
                            <div className="flex items-center justify-between pt-4 border-t border-gray-800/50">
                                <div className="flex items-center gap-4 text-xs">
                                    <span className="text-green-400 bg-green-500/10 px-2 py-1 rounded-lg border border-green-500/20">
                                        Impact: {insight.impact}
                                    </span>
                                    <span className="text-blue-400 bg-blue-500/10 px-2 py-1 rounded-lg border border-blue-500/20">
                                        Action: {insight.action}
                                    </span>
                                </div>
                                <button className="text-xs font-medium text-violet-400 hover:text-violet-300 flex items-center gap-1">
                                    Take Action <ArrowRight className="w-3 h-3" />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>

                <div className="p-6 rounded-2xl bg-gray-900/50 border border-gray-800/50 backdrop-blur-xl">
                    <h3 className="text-lg font-semibold text-white mb-6">Optimization Roadmap</h3>
                    <div className="relative pl-8 space-y-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-800">
                        {[
                            { title: 'Implement Semantic Caching', status: 'In Progress', date: 'Oct 24', description: 'Cache common queries to reduce API calls by ~15%' },
                            { title: 'Model Distillation', status: 'Planned', date: 'Nov 01', description: 'Replace GPT-4 with fine-tuned smaller models for routine tasks' },
                            { title: 'Rate Limit Optimization', status: 'Completed', date: 'Oct 15', description: 'Implemented adaptive rate limiting per department' }
                        ].map((item, index) => (
                            <div key={index} className="relative">
                                <div className={`absolute -left-[29px] top-1 w-3 h-3 rounded-full border-2 ${item.status === 'Completed' ? 'bg-green-500 border-green-500' :
                                        item.status === 'In Progress' ? 'bg-gray-900 border-violet-500' :
                                            'bg-gray-900 border-gray-600'
                                    }`} />
                                <div className="flex justify-between items-start mb-1">
                                    <h4 className="text-white font-medium">{item.title}</h4>
                                    <span className="text-xs text-gray-500">{item.date}</span>
                                </div>
                                <p className="text-sm text-gray-400 mb-2">{item.description}</p>
                                <span className={`text-xs px-2 py-0.5 rounded-full ${item.status === 'Completed' ? 'bg-green-500/10 text-green-400' :
                                        item.status === 'In Progress' ? 'bg-violet-500/10 text-violet-400' :
                                            'bg-gray-800 text-gray-400'
                                    }`}>
                                    {item.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
