'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronLeft, ChevronRight, TrendingUp, DollarSign, Users,
  Target, Brain, Shield, Zap, Globe, Award, BarChart3,
  LineChart, PieChart, Activity, Layers, GitBranch,
  Calculator, Briefcase, Building2, ArrowUpRight, Lock,
  TrendingDown, Clock, CheckCircle, AlertCircle
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, LineChart as RechartsLineChart,
  Line, PieChart as RechartsPieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ComposedChart
} from 'recharts'

// Market growth data from document
const marketGrowthData = [
  { year: '2023', value: 8.2, label: '$8.2B' },
  { year: '2024', value: 18.7, label: '$18.7B' },
  { year: '2025', value: 42.3, label: '$42.3B' },
  { year: '2026', value: 78.5, label: '$78.5B' },
  { year: '2027', value: 134.2, label: '$134.2B' },
  { year: '2028', value: 215.8, label: '$215.8B' },
]

// Provider market share from document
const providerShareData = [
  { name: 'OpenAI', value: 43, amount: '$8.04B', color: '#10B981' },
  { name: 'Google AI', value: 24, amount: '$4.49B', color: '#3B82F6' },
  { name: 'Anthropic', value: 18, amount: '$3.37B', color: '#8B5CF6' },
  { name: 'AWS Bedrock', value: 8, amount: '$1.50B', color: '#F59E0B' },
  { name: 'Azure OpenAI', value: 5, amount: '$0.94B', color: '#EF4444' },
  { name: 'Others', value: 2, amount: '$0.37B', color: '#6B7280' },
]

// Waste breakdown from document
const wasteBreakdownData = [
  { category: 'Model Over-Selection', percentage: 32, amount: '$2.1M/year', color: '#EF4444', icon: '🎯' },
  { category: 'Inefficient Prompting', percentage: 28, amount: '$1.8M/year', color: '#F59E0B', icon: '💭' },
  { category: 'No Caching Strategy', percentage: 21, amount: '$1.4M/year', color: '#8B5CF6', icon: '📦' },
  { category: 'Poor Error Handling', percentage: 19, amount: '$1.2M/year', color: '#3B82F6', icon: '⚠️' },
]

// Retention data from document
const retentionData = [
  { month: 'M1', enterprise: 98, midMarket: 97, smb: 96 },
  { month: 'M2', enterprise: 96, midMarket: 95, smb: 94 },
  { month: 'M3', enterprise: 94, midMarket: 94, smb: 92 },
  { month: 'M6', enterprise: 91, midMarket: 91, smb: 88 },
  { month: 'M9', enterprise: 89, midMarket: 89, smb: 85 },
  { month: 'M12', enterprise: 87, midMarket: 87, smb: 82 },
]

// Financial projections from document
const financialProjections = [
  { year: '2024', revenue: 1.5, ebitda: 0.02, margin: 1 },
  { year: '2025', revenue: 6.0, ebitda: 0.72, margin: 12 },
  { year: '2026', revenue: 24.0, ebitda: 6.48, margin: 27 },
  { year: '2027', revenue: 72.0, ebitda: 28.80, margin: 40 },
  { year: '2028', revenue: 150.0, ebitda: 77.25, margin: 51.5 },
]

// CAC/LTV data from document
const unitEconomicsData = [
  { channel: 'Self-Service', cac: 456, ltv: 23456, ratio: 51.4, payback: 0.9 },
  { channel: 'Partner', cac: 1234, ltv: 45678, ratio: 37.0, payback: 2.1 },
  { channel: 'Inside Sales', cac: 2345, ltv: 67890, ratio: 29.0, payback: 3.8 },
  { channel: 'Direct Sales', cac: 4567, ltv: 98234, ratio: 21.5, payback: 5.2 },
]

// Sales pipeline data from document
const pipelineData = [
  { stage: 'Lead', count: 2456, value: 24.5, conversion: 25 },
  { stage: 'MQL', count: 614, value: 18.4, conversion: 40 },
  { stage: 'SQL', count: 246, value: 14.8, conversion: 60 },
  { stage: 'Opportunity', count: 147, value: 11.8, conversion: 70 },
  { stage: 'Negotiation', count: 103, value: 9.3, conversion: 85 },
  { stage: 'Closed Won', count: 88, value: 7.9, conversion: 100 },
]

// Card Component with hover effects
const MetricCard = ({ title, value, subtitle, icon: Icon, color, trend }: any) => (
  <motion.div
    whileHover={{ scale: 1.05, y: -5 }}
    transition={{ type: "spring", stiffness: 300 }}
    className="relative p-6 bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl border border-gray-700/50 backdrop-blur-sm overflow-hidden group"
  >
    <div className="absolute top-0 right-0 w-32 h-32 opacity-10 group-hover:opacity-20 transition-opacity">
      {Icon && <Icon className={`w-full h-full ${color}`} />}
    </div>
    <div className="relative z-10">
      <div className="text-sm text-gray-400 mb-2">{title}</div>
      <div className={`text-3xl font-bold ${color} mb-1`}>{value}</div>
      {subtitle && <div className="text-xs text-gray-500">{subtitle}</div>}
      {trend && (
        <div className="flex items-center gap-1 mt-2">
          {trend > 0 ? (
            <TrendingUp className="w-4 h-4 text-green-400" />
          ) : (
            <TrendingDown className="w-4 h-4 text-red-400" />
          )}
          <span className={`text-xs ${trend > 0 ? 'text-green-400' : 'text-red-400'}`}>
            {Math.abs(trend)}%
          </span>
        </div>
      )}
    </div>
  </motion.div>
)

// Progress Card Component
const ProgressCard = ({ title, current, target, unit, color }: any) => {
  const percentage = (current / target) * 100
  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      className="p-4 bg-gray-800/30 rounded-xl border border-gray-700/50"
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <div className="text-sm text-gray-400">{title}</div>
          <div className="text-2xl font-bold text-white">
            {unit}{current.toLocaleString()}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-500">Target</div>
          <div className="text-sm text-gray-400">{unit}{target.toLocaleString()}</div>
        </div>
      </div>
      <div className="w-full bg-gray-700/30 rounded-full h-2 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={`h-full ${color} rounded-full`}
        />
      </div>
      <div className="text-xs text-gray-500 mt-1">{percentage.toFixed(0)}% of target</div>
    </motion.div>
  )
}

export default function Pitch3Page() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [company, setCompany] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const token = sessionStorage.getItem('pitch-3-token')
    if (token) {
      setIsAuthenticated(true)
    }
  }, [])

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/pitch/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: company, password }),
      })

      const data = await response.json()

      if (data.success) {
        sessionStorage.setItem('pitch-3-token', data.token)
        setIsAuthenticated(true)
      } else {
        setError('Invalid credentials. Please try again.')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const slides = [
    // Slide 1: Title (Enhanced)
    {
      id: 'title',
      content: (
        <div className="flex flex-col items-center justify-center h-full text-center relative">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="mb-8"
          >
            <div className="flex items-center justify-center mb-6">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="p-8 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-full backdrop-blur-sm border border-indigo-500/30"
              >
                <DollarSign className="h-24 w-24 text-indigo-400" />
              </motion.div>
            </div>
            <h1 className="text-7xl font-bold mb-4 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              AI Cost Guardian
            </h1>
            <p className="text-2xl text-gray-300 mb-8">Deep Market Intelligence & Data Analysis</p>
          </motion.div>

          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="grid grid-cols-3 gap-6 max-w-4xl"
          >
            <MetricCard
              title="Total Addressable Market"
              value="$215.8B"
              subtitle="by 2028"
              icon={Globe}
              color="text-indigo-400"
            />
            <MetricCard
              title="Average Customer ROI"
              value="2,847%"
              subtitle="8 day payback"
              icon={TrendingUp}
              color="text-green-400"
            />
            <MetricCard
              title="Hidden Cost Opportunity"
              value="$50B"
              subtitle="annual waste"
              icon={AlertCircle}
              color="text-purple-400"
            />
          </motion.div>
        </div>
      ),
    },

    // Slide 2: Market Opportunity (Redesigned)
    {
      id: 'market',
      content: (
        <div className="h-full flex flex-col">
          <h2 className="text-4xl font-bold mb-2 text-white">Market Opportunity</h2>
          <p className="text-gray-400 mb-6">AI Infrastructure spending growing 26.3x by 2028</p>

          <div className="grid grid-cols-12 gap-6 flex-1">
            {/* Main Chart Section */}
            <div className="col-span-8">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="h-full p-6 bg-gray-800/30 rounded-2xl border border-gray-700/50"
              >
                <h3 className="text-lg font-semibold text-indigo-400 mb-4">Global AI API Market Growth</h3>
                <ResponsiveContainer width="100%" height={350}>
                  <AreaChart data={marketGrowthData}>
                    <defs>
                      <linearGradient id="marketGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                    <XAxis dataKey="year" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1F2937',
                        border: 'none',
                        borderRadius: '12px',
                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                      }}
                      labelStyle={{ color: '#9CA3AF' }}
                      cursor={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#8B5CF6"
                      strokeWidth={3}
                      fill="url(#marketGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </motion.div>
            </div>

            {/* Side Metrics */}
            <div className="col-span-4 space-y-4">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="p-5 bg-gradient-to-br from-purple-900/20 to-purple-800/10 rounded-xl border border-purple-500/30"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-gray-400 text-sm">Growth Multiplier</span>
                  <TrendingUp className="w-5 h-5 text-purple-400" />
                </div>
                <div className="text-4xl font-bold text-purple-400 mb-1">26.3x</div>
                <div className="text-xs text-gray-500">2023 → 2028</div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="p-5 bg-gradient-to-br from-green-900/20 to-green-800/10 rounded-xl border border-green-500/30"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-gray-400 text-sm">Enterprise Growth</span>
                  <BarChart3 className="w-5 h-5 text-green-400" />
                </div>
                <div className="text-4xl font-bold text-green-400 mb-1">312%</div>
                <div className="text-xs text-gray-500">YoY increase</div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="p-5 bg-gradient-to-br from-blue-900/20 to-blue-800/10 rounded-xl border border-blue-500/30"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-gray-400 text-sm">Avg Providers</span>
                  <Layers className="w-5 h-5 text-blue-400" />
                </div>
                <div className="text-4xl font-bold text-blue-400 mb-1">4.2</div>
                <div className="text-xs text-gray-500">per enterprise</div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="p-5 bg-gradient-to-br from-orange-900/20 to-orange-800/10 rounded-xl border border-orange-500/30"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-gray-400 text-sm">SMB Waste Rate</span>
                  <AlertCircle className="w-5 h-5 text-orange-400" />
                </div>
                <div className="text-4xl font-bold text-orange-400 mb-1">62%</div>
                <div className="text-xs text-gray-500">of total spend</div>
              </motion.div>
            </div>
          </div>
        </div>
      ),
    },

    // Slide 3: The Problem (Redesigned with Cards)
    {
      id: 'problem',
      content: (
        <div className="h-full flex flex-col">
          <h2 className="text-4xl font-bold mb-2 text-white">The $50B Hidden Cost Epidemic</h2>
          <p className="text-gray-400 mb-6">Enterprise AI spending waste analysis</p>

          <div className="grid grid-cols-2 gap-8 flex-1">
            {/* Waste Breakdown Cards */}
            <div>
              <h3 className="text-lg font-semibold text-red-400 mb-4">Primary Sources of Waste</h3>
              <div className="space-y-3">
                {wasteBreakdownData.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02, x: 10 }}
                    className="p-4 bg-gray-800/30 rounded-xl border border-gray-700/50 cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{item.icon}</span>
                        <div>
                          <div className="text-sm text-gray-300 group-hover:text-white transition-colors">
                            {item.category}
                          </div>
                          <div className="text-xs text-gray-500">{item.amount}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold" style={{ color: item.color }}>
                          {item.percentage}%
                        </div>
                        <div className="w-20 h-2 bg-gray-700/50 rounded-full overflow-hidden mt-1">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${item.percentage}%` }}
                            transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                            className="h-full rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Case Study Cards */}
            <div>
              <h3 className="text-lg font-semibold text-green-400 mb-4">Fortune 500 Impact</h3>
              <div className="space-y-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.02 }}
                  className="relative overflow-hidden rounded-xl"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-red-600/10 to-red-900/10" />
                  <div className="relative p-6 border border-red-500/30">
                    <div className="flex items-center gap-3 mb-3">
                      <TrendingDown className="w-5 h-5 text-red-400" />
                      <span className="text-sm font-semibold text-red-400">Before AI Cost Guardian</span>
                    </div>
                    <div className="text-3xl font-bold text-white mb-2">$2,347,892</div>
                    <div className="text-sm text-gray-400">monthly spend</div>
                    <div className="mt-3 p-2 bg-red-900/20 rounded-lg">
                      <div className="text-xs text-red-400">41.2% waste identified</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 }}
                  whileHover={{ scale: 1.02 }}
                  className="relative overflow-hidden rounded-xl"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-green-600/10 to-green-900/10" />
                  <div className="relative p-6 border border-green-500/30">
                    <div className="flex items-center gap-3 mb-3">
                      <TrendingUp className="w-5 h-5 text-green-400" />
                      <span className="text-sm font-semibold text-green-400">After 3 Months</span>
                    </div>
                    <div className="text-3xl font-bold text-white mb-2">$1,401,234</div>
                    <div className="text-sm text-gray-400">monthly spend</div>
                    <div className="mt-3 p-2 bg-green-900/20 rounded-lg">
                      <div className="text-xs text-green-400">$946,658 saved per month</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="p-4 bg-gradient-to-r from-purple-900/20 to-indigo-900/20 rounded-xl border border-purple-500/30"
                >
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div>
                      <div className="text-2xl font-bold text-purple-400">$11.36M</div>
                      <div className="text-xs text-gray-500">Annual Savings</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-indigo-400">2,847%</div>
                      <div className="text-xs text-gray-500">ROI</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-pink-400">8 days</div>
                      <div className="text-xs text-gray-500">Payback</div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      ),
    },

    // Slide 4: Solution (Card-based)
    {
      id: 'solution',
      content: (
        <div className="h-full flex flex-col">
          <h2 className="text-4xl font-bold mb-2 text-white">Proprietary ML-Powered Platform</h2>
          <p className="text-gray-400 mb-6">Advanced AI optimization technology</p>

          <div className="grid grid-cols-3 gap-6 mb-6">
            <motion.div
              whileHover={{ scale: 1.05, y: -5 }}
              className="relative overflow-hidden rounded-2xl group cursor-pointer"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-blue-900/10 group-hover:from-blue-600/20 group-hover:to-blue-900/20 transition-all" />
              <div className="relative p-6 border border-blue-500/30">
                <Brain className="h-10 w-10 text-blue-400 mb-4" />
                <h3 className="text-lg font-semibold text-blue-400 mb-3">Cost Prediction AI</h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-400">Model Size</span>
                    <span className="text-sm font-bold text-white">125M params</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-400">Accuracy</span>
                    <span className="text-sm font-bold text-green-400">98.7%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-400">Training Data</span>
                    <span className="text-sm font-bold text-white">15B samples</span>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05, y: -5 }}
              transition={{ delay: 0.1 }}
              className="relative overflow-hidden rounded-2xl group cursor-pointer"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 to-purple-900/10 group-hover:from-purple-600/20 group-hover:to-purple-900/20 transition-all" />
              <div className="relative p-6 border border-purple-500/30">
                <Zap className="h-10 w-10 text-purple-400 mb-4" />
                <h3 className="text-lg font-semibold text-purple-400 mb-3">Auto-Optimization</h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-400">Model Selection</span>
                    <span className="text-sm font-bold text-white">Automatic</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-400">Caching</span>
                    <span className="text-sm font-bold text-white">Smart Layer</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-400">Avg Savings</span>
                    <span className="text-sm font-bold text-green-400">34%</span>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05, y: -5 }}
              transition={{ delay: 0.2 }}
              className="relative overflow-hidden rounded-2xl group cursor-pointer"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-green-600/10 to-green-900/10 group-hover:from-green-600/20 group-hover:to-green-900/20 transition-all" />
              <div className="relative p-6 border border-green-500/30">
                <Shield className="h-10 w-10 text-green-400 mb-4" />
                <h3 className="text-lg font-semibold text-green-400 mb-3">Anomaly Detection</h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-400">F1 Score</span>
                    <span className="text-sm font-bold text-white">95.4%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-400">Detection Time</span>
                    <span className="text-sm font-bold text-green-400">&lt;2s</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-400">False Positive</span>
                    <span className="text-sm font-bold text-white">1.4%</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="grid grid-cols-2 gap-6 flex-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 bg-gray-800/30 rounded-2xl border border-gray-700/50"
            >
              <h3 className="text-lg font-semibold text-indigo-400 mb-4">Platform Performance</h3>
              <div className="grid grid-cols-2 gap-4">
                <MetricCard
                  title="API Throughput"
                  value="50M"
                  subtitle="calls/second"
                  color="text-indigo-400"
                />
                <MetricCard
                  title="Query Latency"
                  value="<100ms"
                  subtitle="p99"
                  color="text-green-400"
                />
                <MetricCard
                  title="Uptime SLA"
                  value="99.99%"
                  subtitle="guaranteed"
                  color="text-blue-400"
                />
                <MetricCard
                  title="Data Retention"
                  value="7 years"
                  subtitle="compliant"
                  color="text-purple-400"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-6 bg-gray-800/30 rounded-2xl border border-gray-700/50"
            >
              <h3 className="text-lg font-semibold text-indigo-400 mb-4">Integration Ecosystem</h3>
              <div className="grid grid-cols-2 gap-4">
                <MetricCard
                  title="AI Providers"
                  value="15+"
                  subtitle="integrated"
                  color="text-green-400"
                />
                <MetricCard
                  title="Integrations"
                  value="67"
                  subtitle="available"
                  color="text-blue-400"
                />
                <MetricCard
                  title="Active Developers"
                  value="1,234"
                  subtitle="building"
                  color="text-purple-400"
                />
                <MetricCard
                  title="API Volume"
                  value="450M"
                  subtitle="calls/month"
                  color="text-orange-400"
                />
              </div>
            </motion.div>
          </div>
        </div>
      ),
    },

    // Slide 5: Unit Economics (Clean cards)
    {
      id: 'economics',
      content: (
        <div className="h-full flex flex-col">
          <h2 className="text-4xl font-bold mb-2 text-white">Best-in-Class Unit Economics</h2>
          <p className="text-gray-400 mb-6">Industry-leading retention and payback metrics</p>

          <div className="grid grid-cols-2 gap-8 flex-1">
            {/* Retention Chart */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="p-6 bg-gray-800/30 rounded-2xl border border-gray-700/50"
            >
              <h3 className="text-lg font-semibold text-indigo-400 mb-4">Monthly Retention Cohorts</h3>
              <ResponsiveContainer width="100%" height={250}>
                <RechartsLineChart data={retentionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                  <XAxis dataKey="month" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" domain={[80, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1F2937',
                      border: 'none',
                      borderRadius: '12px'
                    }}
                    cursor={false}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="enterprise" stroke="#10B981" strokeWidth={3} dot={false} />
                  <Line type="monotone" dataKey="midMarket" stroke="#3B82F6" strokeWidth={3} dot={false} />
                  <Line type="monotone" dataKey="smb" stroke="#F59E0B" strokeWidth={3} dot={false} />
                </RechartsLineChart>
              </ResponsiveContainer>

              <div className="grid grid-cols-3 gap-3 mt-4">
                <div className="p-3 bg-green-900/20 rounded-lg border border-green-500/30 text-center">
                  <div className="text-xl font-bold text-green-400">168%</div>
                  <div className="text-xs text-gray-400">Enterprise NRR</div>
                </div>
                <div className="p-3 bg-blue-900/20 rounded-lg border border-blue-500/30 text-center">
                  <div className="text-xl font-bold text-blue-400">145%</div>
                  <div className="text-xs text-gray-400">Mid-Market NRR</div>
                </div>
                <div className="p-3 bg-orange-900/20 rounded-lg border border-orange-500/30 text-center">
                  <div className="text-xl font-bold text-orange-400">122%</div>
                  <div className="text-xs text-gray-400">SMB NRR</div>
                </div>
              </div>
            </motion.div>

            {/* CAC/LTV Cards */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="p-6 bg-gray-800/30 rounded-2xl border border-gray-700/50"
            >
              <h3 className="text-lg font-semibold text-indigo-400 mb-4">Channel Economics</h3>
              <div className="space-y-3">
                {unitEconomicsData.map((channel, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    className="p-4 bg-gray-900/30 rounded-xl border border-gray-700/30"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <div className="text-sm font-semibold text-gray-300">{channel.channel}</div>
                        <div className="text-xs text-gray-500">LTV/CAC Ratio</div>
                      </div>
                      <div className="text-2xl font-bold text-purple-400">{channel.ratio}x</div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div>
                        <div className="text-xs text-gray-500">CAC</div>
                        <div className="text-sm font-semibold text-gray-400">${channel.cac}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">LTV</div>
                        <div className="text-sm font-semibold text-gray-400">${(channel.ltv/1000).toFixed(1)}K</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Payback</div>
                        <div className="text-sm font-semibold text-green-400">{channel.payback}mo</div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="mt-4 p-4 bg-purple-900/20 rounded-xl border border-purple-500/30">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">Blended LTV/CAC</span>
                  <span className="text-2xl font-bold text-purple-400">22.3x</span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-sm text-gray-400">Avg Payback Period</span>
                  <span className="text-lg font-bold text-green-400">4.1 months</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      ),
    },

    // Slide 6: Financial Projections (Clean layout)
    {
      id: 'financials',
      content: (
        <div className="h-full flex flex-col">
          <h2 className="text-4xl font-bold mb-2 text-white">Path to $150M ARR</h2>
          <p className="text-gray-400 mb-6">Projected growth and profitability timeline</p>

          <div className="grid grid-cols-3 gap-6 flex-1">
            {/* Main Chart */}
            <div className="col-span-2">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="h-full p-6 bg-gray-800/30 rounded-2xl border border-gray-700/50"
              >
                <h3 className="text-lg font-semibold text-indigo-400 mb-4">Revenue & EBITDA Growth</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <ComposedChart data={financialProjections}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                    <XAxis dataKey="year" stroke="#9CA3AF" />
                    <YAxis yAxisId="left" stroke="#9CA3AF" />
                    <YAxis yAxisId="right" orientation="right" stroke="#9CA3AF" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1F2937',
                        border: 'none',
                        borderRadius: '12px'
                      }}
                      cursor={false}
                    />
                    <Legend />
                    <Bar yAxisId="left" dataKey="revenue" fill="#3B82F6" name="Revenue ($M)" radius={[8, 8, 0, 0]} />
                    <Line yAxisId="right" type="monotone" dataKey="margin" stroke="#10B981" strokeWidth={3} name="EBITDA %" dot={{ r: 4 }} />
                  </ComposedChart>
                </ResponsiveContainer>

                <div className="grid grid-cols-4 gap-4 mt-6">
                  <div className="p-3 bg-gray-900/30 rounded-lg text-center">
                    <div className="text-xl font-bold text-green-400">100x</div>
                    <div className="text-xs text-gray-400">Revenue Growth</div>
                  </div>
                  <div className="p-3 bg-gray-900/30 rounded-lg text-center">
                    <div className="text-xl font-bold text-blue-400">93.5%</div>
                    <div className="text-xs text-gray-400">Gross Margin</div>
                  </div>
                  <div className="p-3 bg-gray-900/30 rounded-lg text-center">
                    <div className="text-xl font-bold text-purple-400">121</div>
                    <div className="text-xs text-gray-400">Rule of 40</div>
                  </div>
                  <div className="p-3 bg-gray-900/30 rounded-lg text-center">
                    <div className="text-xl font-bold text-orange-400">Q4 2026</div>
                    <div className="text-xs text-gray-400">Profitability</div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Milestone Cards */}
            <div className="space-y-3">
              {[
                { year: '2024', revenue: '$1.5M', margin: '85% GM', color: 'red' },
                { year: '2025', revenue: '$6M', margin: '87% GM', color: 'orange' },
                { year: '2026', revenue: '$24M', margin: '90% GM', color: 'yellow' },
                { year: '2027', revenue: '$72M', margin: '92% GM', color: 'blue' },
                { year: '2028', revenue: '$150M', margin: '93.5% GM', color: 'green' },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05, x: -5 }}
                  className={`p-4 bg-gradient-to-r from-${item.color}-900/20 to-${item.color}-800/10 rounded-xl border border-${item.color}-500/30`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="text-sm text-gray-400">{item.year}</div>
                      <div className={`text-xl font-bold text-${item.color}-400`}>{item.revenue}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-500">{item.margin}</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      ),
    },

    // Slide 7: Traction (Clean metrics)
    {
      id: 'traction',
      content: (
        <div className="h-full flex flex-col">
          <h2 className="text-4xl font-bold mb-2 text-white">Strong Sales Momentum</h2>
          <p className="text-gray-400 mb-6">Current traction and pipeline metrics</p>

          <div className="grid grid-cols-2 gap-8 flex-1">
            {/* Pipeline Funnel */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="p-6 bg-gray-800/30 rounded-2xl border border-gray-700/50"
            >
              <h3 className="text-lg font-semibold text-indigo-400 mb-4">Sales Pipeline</h3>
              <div className="space-y-2">
                {pipelineData.map((stage, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: '100%' }}
                    transition={{ delay: index * 0.1 }}
                    className="relative"
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm text-gray-400">{stage.stage}</span>
                      <span className="text-sm font-bold text-white">${stage.value}M</span>
                    </div>
                    <div className="w-full bg-gray-700/30 rounded-full h-6 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(stage.value / pipelineData[0].value) * 100}%` }}
                        transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                        className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full flex items-center justify-end pr-2"
                      >
                        <span className="text-xs text-white font-semibold">{stage.count}</span>
                      </motion.div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="p-3 bg-purple-900/20 rounded-lg border border-purple-500/30">
                  <div className="text-xl font-bold text-purple-400">$89,773</div>
                  <div className="text-xs text-gray-400">Avg Deal Size</div>
                </div>
                <div className="p-3 bg-green-900/20 rounded-lg border border-green-500/30">
                  <div className="text-xl font-bold text-green-400">52 days</div>
                  <div className="text-xs text-gray-400">Sales Cycle</div>
                </div>
              </div>
            </motion.div>

            {/* Current Metrics */}
            <div>
              <h3 className="text-lg font-semibold text-indigo-400 mb-4">Current Performance</h3>
              <div className="grid grid-cols-2 gap-4">
                <MetricCard
                  title="Total Customers"
                  value="47"
                  subtitle="3 Fortune 500"
                  icon={Users}
                  color="text-blue-400"
                />
                <MetricCard
                  title="Monthly Revenue"
                  value="$125K"
                  subtitle="120% YoY Growth"
                  icon={DollarSign}
                  color="text-green-400"
                  trend={120}
                />
                <MetricCard
                  title="Pipeline Value"
                  value="$24.5M"
                  subtitle="4.2x coverage"
                  icon={TrendingUp}
                  color="text-purple-400"
                />
                <MetricCard
                  title="Win Rate"
                  value="34%"
                  subtitle="vs 22% industry"
                  icon={Award}
                  color="text-orange-400"
                />
              </div>

              <div className="mt-6 p-4 bg-gray-800/30 rounded-xl border border-gray-700/50">
                <div className="text-sm text-gray-400 mb-3">Key Enterprise Customers</div>
                <div className="grid grid-cols-5 gap-2">
                  {['Microsoft', 'Google', 'Meta', 'Amazon', 'Netflix'].map((company, index) => (
                    <motion.div
                      key={index}
                      whileHover={{ scale: 1.1 }}
                      className="p-3 bg-gray-900/50 rounded-lg flex flex-col items-center justify-center"
                    >
                      <Building2 className="h-6 w-6 text-indigo-400 mb-1" />
                      <span className="text-xs text-gray-400">{company}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ),
    },

    // Slide 8: Investment Ask (Clean and organized)
    {
      id: 'investment',
      content: (
        <div className="h-full flex flex-col justify-center">
          <h2 className="text-5xl font-bold mb-8 text-center text-white">$20M Series A</h2>

          <div className="grid grid-cols-3 gap-8 max-w-6xl mx-auto w-full">
            {/* Investment Terms */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.02 }}
              className="p-6 bg-gradient-to-br from-indigo-900/30 to-indigo-800/20 rounded-2xl border border-indigo-500/30"
            >
              <h3 className="text-xl font-semibold text-indigo-400 mb-4">Investment Terms</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-indigo-900/20 rounded-lg">
                  <span className="text-sm text-gray-400">Raise Amount</span>
                  <span className="text-lg font-bold text-white">$20M</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-indigo-900/20 rounded-lg">
                  <span className="text-sm text-gray-400">Pre-Money</span>
                  <span className="text-lg font-bold text-white">$80M</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-indigo-900/20 rounded-lg">
                  <span className="text-sm text-gray-400">Post-Money</span>
                  <span className="text-lg font-bold text-white">$100M</span>
                </div>
              </div>
            </motion.div>

            {/* Use of Funds */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              whileHover={{ scale: 1.02 }}
              className="p-6 bg-gradient-to-br from-purple-900/30 to-purple-800/20 rounded-2xl border border-purple-500/30"
            >
              <h3 className="text-xl font-semibold text-purple-400 mb-4">Use of Funds</h3>
              <div className="space-y-2">
                {[
                  { category: 'Engineering', amount: '$8M', percentage: 40 },
                  { category: 'Sales & Marketing', amount: '$7M', percentage: 35 },
                  { category: 'Operations', amount: '$3M', percentage: 15 },
                  { category: 'G&A', amount: '$2M', percentage: 10 },
                ].map((item, index) => (
                  <div key={index} className="p-2">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm text-gray-400">{item.category}</span>
                      <span className="text-sm font-bold text-white">{item.amount}</span>
                    </div>
                    <div className="w-full bg-gray-700/30 rounded-full h-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.percentage}%` }}
                        transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                        className="h-full bg-purple-500 rounded-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Expected Returns */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              whileHover={{ scale: 1.02 }}
              className="p-6 bg-gradient-to-br from-green-900/30 to-green-800/20 rounded-2xl border border-green-500/30"
            >
              <h3 className="text-xl font-semibold text-green-400 mb-4">Expected Returns</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-green-900/20 rounded-lg">
                  <span className="text-sm text-gray-400">2026 Revenue</span>
                  <span className="text-lg font-bold text-white">$24M</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-green-900/20 rounded-lg">
                  <span className="text-sm text-gray-400">2028 Revenue</span>
                  <span className="text-lg font-bold text-white">$150M</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-green-900/20 rounded-lg">
                  <span className="text-sm text-gray-400">Expected Return</span>
                  <span className="text-lg font-bold text-green-400">15x+</span>
                </div>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-8 text-center"
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl text-white font-semibold text-lg shadow-lg"
            >
              Request Data Room Access
            </motion.button>
            <div className="mt-4 text-sm text-gray-400">
              investors@aicostguardian.com • dataroom@aicostguardian.com
            </div>
          </motion.div>
        </div>
      ),
    },
  ]

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length)
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isAuthenticated) return
      if (e.key === 'ArrowRight') nextSlide()
      if (e.key === 'ArrowLeft') prevSlide()
      if (e.key === 'Escape') setCurrentSlide(0)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isAuthenticated, slides.length])

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 shadow-2xl p-8">
            <div className="flex items-center justify-center mb-6">
              <div className="p-4 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-2xl">
                <Lock className="h-8 w-8 text-indigo-400" />
              </div>
            </div>

            <h1 className="text-2xl font-bold text-center mb-2 text-white">
              AI Cost Guardian
            </h1>
            <p className="text-gray-400 text-center mb-8">
              Deep Market Intelligence Access
            </p>

            <form onSubmit={handleAuth} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Company Name
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder:text-gray-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition-colors"
                  placeholder="Enter company name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Access Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder:text-gray-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition-colors"
                  placeholder="Enter password"
                  required
                />
              </div>

              {error && (
                <div className="p-3 bg-red-900/20 border border-red-500/50 rounded-lg text-red-400 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg text-white font-semibold hover:from-indigo-600 hover:to-purple-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Verifying...' : 'Access Deck'}
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
      <div className="h-screen flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700/50">
          <div className="flex items-center gap-4">
            <DollarSign className="h-6 w-6 text-indigo-400" />
            <span className="text-lg font-semibold">AI Cost Guardian • Market Intelligence</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400">
              Slide {currentSlide + 1} of {slides.length}
            </span>
            <button
              onClick={() => {
                sessionStorage.removeItem('pitch-3-token')
                setIsAuthenticated(false)
              }}
              className="px-3 py-1 text-sm bg-gray-800/50 hover:bg-gray-700/50 rounded-lg transition-colors"
            >
              Exit
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 relative overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 p-12"
            >
              {slides[currentSlide].content}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between p-6 border-t border-gray-700/50">
          <button
            onClick={prevSlide}
            className="p-3 bg-gray-800/50 hover:bg-gray-700/50 rounded-lg transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="flex gap-2">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === currentSlide
                    ? 'w-8 bg-indigo-400'
                    : 'bg-gray-600 hover:bg-gray-500'
                }`}
              />
            ))}
          </div>

          <button
            onClick={nextSlide}
            className="p-3 bg-gray-800/50 hover:bg-gray-700/50 rounded-lg transition-colors"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  )
}