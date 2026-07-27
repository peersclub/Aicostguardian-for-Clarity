'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Lock, ArrowRight, Eye, EyeOff, TrendingUp, Shield, Users, Sparkles,
  BarChart3, Zap, DollarSign, CheckCircle2, ArrowLeft, ChevronRight,
  ChevronLeft, Target, Rocket, Globe, Award, Building2, Cpu,
  LineChart, PieChart, Activity, AlertCircle, Gauge, Brain,
  Cloud, Database, GitBranch, Package, Layers, Monitor
} from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function Pitch2Page() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [currentSlide, setCurrentSlide] = useState(0)

  // Check if user is already authenticated
  useEffect(() => {
    const token = sessionStorage.getItem('pitch2_token')
    if (token) {
      setIsAuthenticated(true)
    }
  }, [])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!isAuthenticated) return

      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault()
        nextSlide()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        prevSlide()
      } else if (e.key === 'Home') {
        e.preventDefault()
        setCurrentSlide(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        setCurrentSlide(slides.length - 1)
      } else if (e.key === 'Escape') {
        e.preventDefault()
        handleLogout()
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [isAuthenticated, currentSlide])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/pitch/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'aicostguardian', password }),
      })

      const data = await response.json()

      if (data.success) {
        sessionStorage.setItem('pitch2_token', data.token)
        setIsAuthenticated(true)
      } else {
        setError('Invalid password. Please try again.')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
  }

  const handleLogout = () => {
    sessionStorage.removeItem('pitch2_token')
    setIsAuthenticated(false)
    setCurrentSlide(0)
    setPassword('')
  }

  // Company logos component
  const CompanyLogos = ({ companies }: { companies: string[] }) => (
    <div className="flex items-center justify-center gap-8 flex-wrap">
      {companies.map((company, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
          className="px-6 py-3 bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700"
        >
          <span className="text-lg font-semibold text-gray-300">{company}</span>
        </motion.div>
      ))}
    </div>
  )

  // Pitch deck slides
  const slides = [
    // Slide 1: Title
    {
      id: 'title',
      component: (
        <div className="h-full flex flex-col items-center justify-center text-center px-8">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center justify-center mb-8">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full blur-3xl opacity-50" />
                <Shield className="h-32 w-32 text-white relative z-10" />
              </div>
            </div>
            <h1 className="text-7xl font-bold mb-6 bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 bg-clip-text text-transparent">
              AI Cost Guardian
            </h1>
            <p className="text-3xl text-gray-300 mb-4">Enterprise AI Operations Platform</p>
            <p className="text-xl text-gray-400">Save 30-40% on AI costs while maintaining quality</p>
            <div className="mt-12 flex items-center justify-center gap-4">
              <div className="h-1 w-20 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full" />
              <Cpu className="h-6 w-6 text-cyan-400" />
              <div className="h-1 w-20 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-full" />
            </div>
            <div className="mt-8 text-lg text-gray-500">
              Seed Round Investment Deck | Q4 2025
            </div>
          </motion.div>
        </div>
      ),
    },

    // Slide 2: Problem Statement
    {
      id: 'problem',
      component: (
        <div className="h-full flex flex-col px-16 py-12">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-4 mb-12">
              <div className="p-4 bg-red-500/20 rounded-2xl border border-red-500/30">
                <AlertCircle className="h-10 w-10 text-red-400" />
              </div>
              <h2 className="text-5xl font-bold text-white">The $50B Problem</h2>
            </div>

            <div className="grid grid-cols-2 gap-8">
              <motion.div
                className="p-8 bg-gradient-to-br from-red-500/10 to-orange-500/10 backdrop-blur-sm rounded-2xl border border-red-500/30"
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <div className="text-5xl font-bold text-red-400 mb-4">73%</div>
                <h3 className="text-2xl font-semibold text-white mb-3">AI Cost Overruns</h3>
                <p className="text-lg text-gray-300">
                  of enterprises exceed their AI budget by 2-3x in the first year
                </p>
              </motion.div>

              <motion.div
                className="p-8 bg-gradient-to-br from-orange-500/10 to-yellow-500/10 backdrop-blur-sm rounded-2xl border border-orange-500/30"
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <div className="text-5xl font-bold text-orange-400 mb-4">$2.3M</div>
                <h3 className="text-2xl font-semibold text-white mb-3">Annual Waste</h3>
                <p className="text-lg text-gray-300">
                  Average unnecessary AI spend per enterprise due to inefficiencies
                </p>
              </motion.div>

              <motion.div
                className="p-8 bg-gradient-to-br from-yellow-500/10 to-amber-500/10 backdrop-blur-sm rounded-2xl border border-yellow-500/30"
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <div className="text-5xl font-bold text-yellow-400 mb-4">89%</div>
                <h3 className="text-2xl font-semibold text-white mb-3">No Visibility</h3>
                <p className="text-lg text-gray-300">
                  of companies lack real-time visibility into AI usage and costs
                </p>
              </motion.div>

              <motion.div
                className="p-8 bg-gradient-to-br from-amber-500/10 to-red-500/10 backdrop-blur-sm rounded-2xl border border-amber-500/30"
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <div className="text-5xl font-bold text-amber-400 mb-4">5+ hrs</div>
                <h3 className="text-2xl font-semibold text-white mb-3">Weekly Overhead</h3>
                <p className="text-lg text-gray-300">
                  Engineering time spent manually tracking and optimizing AI costs
                </p>
              </motion.div>
            </div>

            <motion.div
              className="mt-8 p-6 bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              <p className="text-xl text-gray-300 text-center">
                <strong className="text-white">"We're spending $500K/month on AI but have no idea if we're getting value"</strong>
                <br />
                <span className="text-gray-400">- CTO, Fortune 500 Financial Services Company</span>
              </p>
            </motion.div>
          </motion.div>
        </div>
      ),
    },

    // Slide 3: Market Opportunity
    {
      id: 'market',
      component: (
        <div className="h-full flex flex-col px-16 py-12">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-4 mb-12">
              <div className="p-4 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-2xl border border-green-500/30">
                <Globe className="h-10 w-10 text-green-400" />
              </div>
              <h2 className="text-5xl font-bold text-white">Market Opportunity</h2>
            </div>

            <div className="space-y-6">
              {/* TAM */}
              <motion.div
                className="p-6 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 backdrop-blur-sm rounded-2xl border border-blue-500/30"
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ delay: 0.2, duration: 0.8 }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-2">Total Addressable Market (TAM)</h3>
                    <p className="text-gray-300">Global AI infrastructure management market</p>
                  </div>
                  <div className="text-right">
                    <div className="text-6xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                      $31B
                    </div>
                    <p className="text-sm text-gray-400">by 2027 • 47% CAGR</p>
                  </div>
                </div>
              </motion.div>

              {/* SAM */}
              <motion.div
                className="p-6 bg-gradient-to-r from-green-500/10 to-emerald-500/10 backdrop-blur-sm rounded-2xl border border-green-500/30"
                initial={{ width: 0 }}
                animate={{ width: '75%' }}
                transition={{ delay: 0.4, duration: 0.8 }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-2">Serviceable Addressable Market (SAM)</h3>
                    <div className="space-y-1 text-gray-300">
                      <p>• 50,000+ companies spending &gt;$100K/year on AI</p>
                      <p>• $60,000 average contract value</p>
                      <p>• 120% net revenue retention</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-6xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                      $3B
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* SOM */}
              <motion.div
                className="p-6 bg-gradient-to-r from-purple-500/10 to-pink-500/10 backdrop-blur-sm rounded-2xl border border-purple-500/30"
                initial={{ width: 0 }}
                animate={{ width: '50%' }}
                transition={{ delay: 0.6, duration: 0.8 }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-2">Serviceable Obtainable Market (SOM)</h3>
                    <div className="space-y-1 text-gray-300">
                      <p>• 5,000 target customers by Year 5</p>
                      <p>• 15% market share in enterprise segment</p>
                      <p>• Focus: Technology, Finance, Healthcare</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-6xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                      $300M
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      ),
    },

    // Slide 4: Solution Overview
    {
      id: 'solution',
      component: (
        <div className="h-full flex flex-col px-16 py-12">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-4 mb-12">
              <div className="p-4 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-2xl border border-indigo-500/30">
                <Cpu className="h-10 w-10 text-indigo-400" />
              </div>
              <h2 className="text-5xl font-bold text-white">AI Cost Guardian Platform</h2>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <motion.div
                className="p-6 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 backdrop-blur-sm rounded-2xl border border-blue-500/30"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <Activity className="h-8 w-8 text-blue-400" />
                  <h3 className="text-xl font-bold text-white">Real-time Cost Tracking</h3>
                </div>
                <ul className="space-y-2 text-gray-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>Sub-second latency monitoring</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>Token-level granularity (99.9% accuracy)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>Multi-provider aggregation</span>
                  </li>
                </ul>
              </motion.div>

              <motion.div
                className="p-6 bg-gradient-to-br from-green-500/10 to-emerald-500/10 backdrop-blur-sm rounded-2xl border border-green-500/30"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <Brain className="h-8 w-8 text-green-400" />
                  <h3 className="text-xl font-bold text-white">Intelligent Optimization</h3>
                </div>
                <ul className="space-y-2 text-gray-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>30-40% average cost reduction</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>AI-powered model selection</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>Smart prompt optimization</span>
                  </li>
                </ul>
              </motion.div>

              <motion.div
                className="p-6 bg-gradient-to-br from-purple-500/10 to-pink-500/10 backdrop-blur-sm rounded-2xl border border-purple-500/30"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <Shield className="h-8 w-8 text-purple-400" />
                  <h3 className="text-xl font-bold text-white">Enterprise Governance</h3>
                </div>
                <ul className="space-y-2 text-gray-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>Budget enforcement with hard stops</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>Compliance tracking (SOC 2, GDPR)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>RBAC with SSO/SAML support</span>
                  </li>
                </ul>
              </motion.div>

              <motion.div
                className="p-6 bg-gradient-to-br from-orange-500/10 to-red-500/10 backdrop-blur-sm rounded-2xl border border-orange-500/30"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <LineChart className="h-8 w-8 text-orange-400" />
                  <h3 className="text-xl font-bold text-white">Predictive Analytics</h3>
                </div>
                <ul className="space-y-2 text-gray-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>ML-based cost forecasting</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>Anomaly detection with alerts</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>ROI dashboards for executives</span>
                  </li>
                </ul>
              </motion.div>
            </div>
          </motion.div>
        </div>
      ),
    },

    // Slide 5: Competitive Advantage
    {
      id: 'competitive',
      component: (
        <div className="h-full flex flex-col px-16 py-12">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-4 mb-12">
              <div className="p-4 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-2xl border border-yellow-500/30">
                <Award className="h-10 w-10 text-yellow-400" />
              </div>
              <h2 className="text-5xl font-bold text-white">Why We Win</h2>
            </div>

            {/* Competitor Comparison */}
            <div className="mb-8 overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4 text-white">Competitor</th>
                    <th className="text-left py-3 px-4 text-red-400">Their Weakness</th>
                    <th className="text-left py-3 px-4 text-green-400">Our Strength</th>
                  </tr>
                </thead>
                <tbody className="text-gray-300">
                  <motion.tr
                    className="border-b border-gray-800"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <td className="py-3 px-4 font-semibold">Datadog</td>
                    <td className="py-3 px-4">Generic observability, not AI-specific</td>
                    <td className="py-3 px-4">Purpose-built for AI operations</td>
                  </motion.tr>
                  <motion.tr
                    className="border-b border-gray-800"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <td className="py-3 px-4 font-semibold">AWS CloudWatch</td>
                    <td className="py-3 px-4">Single cloud provider</td>
                    <td className="py-3 px-4">Multi-provider support</td>
                  </motion.tr>
                  <motion.tr
                    className="border-b border-gray-800"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <td className="py-3 px-4 font-semibold">Spreadsheets</td>
                    <td className="py-3 px-4">Manual, error-prone, delayed</td>
                    <td className="py-3 px-4">Real-time automation</td>
                  </motion.tr>
                  <motion.tr
                    className="border-b border-gray-800"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <td className="py-3 px-4 font-semibold">In-house tools</td>
                    <td className="py-3 px-4">Expensive to build & maintain</td>
                    <td className="py-3 px-4">Plug-and-play, constant updates</td>
                  </motion.tr>
                </tbody>
              </table>
            </div>

            {/* Defensible Moats */}
            <h3 className="text-2xl font-bold text-white mb-6">Our Defensible Moats</h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: GitBranch, title: 'Network Effects', desc: 'Benchmark database improves with every customer' },
                { icon: Lock, title: 'High Switching Costs', desc: 'Deep integration with CI/CD and workflows' },
                { icon: Database, title: 'Data Advantage', desc: 'Largest proprietary AI usage dataset' },
                { icon: Shield, title: 'IP Portfolio', desc: '3 patents pending on optimization algorithms' },
                { icon: Award, title: 'Brand', desc: 'Becoming the category-defining company' },
              ].map((moat, idx) => (
                <motion.div
                  key={idx}
                  className="p-4 bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.6 + idx * 0.1 }}
                >
                  <div className="flex items-start gap-3">
                    <moat.icon className="h-6 w-6 text-indigo-400 flex-shrink-0 mt-1" />
                    <div>
                      <p className="font-semibold text-white mb-1">{moat.title}</p>
                      <p className="text-sm text-gray-400">{moat.desc}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      ),
    },

    // Slide 6: Business Model
    {
      id: 'business-model',
      component: (
        <div className="h-full flex flex-col px-16 py-12">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="p-4 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-2xl border border-green-500/30">
                <DollarSign className="h-10 w-10 text-green-400" />
              </div>
              <h2 className="text-5xl font-bold text-white">Revenue Model</h2>
            </div>

            {/* Revenue Streams */}
            <div className="grid grid-cols-3 gap-6 mb-8">
              <motion.div
                className="p-6 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 backdrop-blur-sm rounded-xl border border-blue-500/30"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <h3 className="text-xl font-bold text-white mb-2">Platform Subscriptions</h3>
                <div className="text-3xl font-bold text-blue-400 mb-2">70%</div>
                <p className="text-sm text-gray-400">of revenue</p>
                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-gray-300">
                    <span>Starter</span>
                    <span className="text-white">$500/mo</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Growth</span>
                    <span className="text-white">$2,000/mo</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Enterprise</span>
                    <span className="text-white">$10,000+/mo</span>
                  </div>
                </div>
              </motion.div>

              <motion.div
                className="p-6 bg-gradient-to-br from-green-500/10 to-emerald-500/10 backdrop-blur-sm rounded-xl border border-green-500/30"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <h3 className="text-xl font-bold text-white mb-2">Success-Based</h3>
                <div className="text-3xl font-bold text-green-400 mb-2">20%</div>
                <p className="text-sm text-gray-400">of revenue</p>
                <div className="mt-4 space-y-2 text-sm text-gray-300">
                  <p>• 10% of savings generated</p>
                  <p>• Aligned incentives</p>
                  <p>• Avg: $20-50K/month saved</p>
                </div>
              </motion.div>

              <motion.div
                className="p-6 bg-gradient-to-br from-purple-500/10 to-pink-500/10 backdrop-blur-sm rounded-xl border border-purple-500/30"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <h3 className="text-xl font-bold text-white mb-2">Professional Services</h3>
                <div className="text-3xl font-bold text-purple-400 mb-2">10%</div>
                <p className="text-sm text-gray-400">of revenue</p>
                <div className="mt-4 space-y-2 text-sm text-gray-300">
                  <p>• Implementation: $25K</p>
                  <p>• Integrations: $50K+</p>
                  <p>• Training: $10K</p>
                </div>
              </motion.div>
            </div>

            {/* Unit Economics */}
            <motion.div
              className="p-6 bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <h3 className="text-2xl font-bold text-white mb-6">Unit Economics</h3>
              <div className="grid grid-cols-5 gap-4">
                {[
                  { label: 'CAC', value: '$3,000', color: 'text-blue-400' },
                  { label: 'LTV', value: '$72,000', color: 'text-green-400' },
                  { label: 'LTV/CAC', value: '24x', color: 'text-purple-400' },
                  { label: 'Gross Margin', value: '85%', color: 'text-orange-400' },
                  { label: 'Payback', value: '4 months', color: 'text-cyan-400' },
                ].map((metric, idx) => (
                  <div key={idx} className="text-center">
                    <p className="text-sm text-gray-400 mb-2">{metric.label}</p>
                    <p className={`text-3xl font-bold ${metric.color}`}>{metric.value}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      ),
    },

    // Slide 7: Go-to-Market Strategy
    {
      id: 'gtm',
      component: (
        <div className="h-full flex flex-col px-16 py-12">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-4 mb-12">
              <div className="p-4 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-2xl border border-indigo-500/30">
                <Rocket className="h-10 w-10 text-indigo-400" />
              </div>
              <h2 className="text-5xl font-bold text-white">Three-Phase Market Domination</h2>
            </div>

            <div className="space-y-6">
              {/* Phase 1 */}
              <motion.div
                className="p-6 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 backdrop-blur-sm rounded-2xl border border-blue-500/30"
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <div className="flex items-start gap-6">
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 bg-blue-500/20 rounded-2xl flex items-center justify-center">
                      <span className="text-2xl font-bold text-blue-400">1</span>
                    </div>
                  </div>
                  <div className="flex-grow">
                    <h3 className="text-2xl font-bold text-white mb-2">📍 Phase 1: Land (Months 1-6)</h3>
                    <p className="text-lg text-gray-300 mb-3">
                      <strong className="text-white">Target:</strong> AI-first startups (Series A-C)
                    </p>
                    <div className="grid grid-cols-3 gap-4 text-gray-400">
                      <div>
                        <p className="font-semibold text-white mb-1">Strategy</p>
                        <p>Product-led growth with free tier</p>
                      </div>
                      <div>
                        <p className="font-semibold text-white mb-1">Channels</p>
                        <p>Direct sales, developer communities</p>
                      </div>
                      <div>
                        <p className="font-semibold text-white mb-1">Goal</p>
                        <p>100 customers, prove PMF</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Phase 2 */}
              <motion.div
                className="p-6 bg-gradient-to-r from-green-500/10 to-emerald-500/10 backdrop-blur-sm rounded-2xl border border-green-500/30"
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <div className="flex items-start gap-6">
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 bg-green-500/20 rounded-2xl flex items-center justify-center">
                      <span className="text-2xl font-bold text-green-400">2</span>
                    </div>
                  </div>
                  <div className="flex-grow">
                    <h3 className="text-2xl font-bold text-white mb-2">📈 Phase 2: Expand (Months 7-18)</h3>
                    <p className="text-lg text-gray-300 mb-3">
                      <strong className="text-white">Target:</strong> Mid-market technology companies
                    </p>
                    <div className="grid grid-cols-3 gap-4 text-gray-400">
                      <div>
                        <p className="font-semibold text-white mb-1">Strategy</p>
                        <p>Inside sales + channel partnerships</p>
                      </div>
                      <div>
                        <p className="font-semibold text-white mb-1">Partners</p>
                        <p>AWS, GCP, Azure marketplaces</p>
                      </div>
                      <div>
                        <p className="font-semibold text-white mb-1">Goal</p>
                        <p>1,000 customers, $500K MRR</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Phase 3 */}
              <motion.div
                className="p-6 bg-gradient-to-r from-purple-500/10 to-pink-500/10 backdrop-blur-sm rounded-2xl border border-purple-500/30"
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <div className="flex items-start gap-6">
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center">
                      <span className="text-2xl font-bold text-purple-400">3</span>
                    </div>
                  </div>
                  <div className="flex-grow">
                    <h3 className="text-2xl font-bold text-white mb-2">🏢 Phase 3: Enterprise (Months 19+)</h3>
                    <p className="text-lg text-gray-300 mb-3">
                      <strong className="text-white">Target:</strong> Fortune 1000
                    </p>
                    <div className="grid grid-cols-3 gap-4 text-gray-400">
                      <div>
                        <p className="font-semibold text-white mb-1">Strategy</p>
                        <p>Enterprise sales + strategic accounts</p>
                      </div>
                      <div>
                        <p className="font-semibold text-white mb-1">Proof</p>
                        <p>ROI cases, security certs</p>
                      </div>
                      <div>
                        <p className="font-semibold text-white mb-1">Goal</p>
                        <p>50 enterprise, $2M MRR</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      ),
    },

    // Slide 8: Traction & Validation
    {
      id: 'traction',
      component: (
        <div className="h-full flex flex-col px-16 py-12">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-4 mb-12">
              <div className="p-4 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-2xl border border-green-500/30">
                <TrendingUp className="h-10 w-10 text-green-400" />
              </div>
              <h2 className="text-5xl font-bold text-white">Proven Product-Market Fit</h2>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-3 gap-6 mb-10">
              {[
                { label: 'MRR', value: '$125K', growth: '40% MoM', color: 'from-blue-400 to-indigo-400' },
                { label: 'Customers', value: '47', growth: '3 Fortune 500', color: 'from-green-400 to-emerald-400' },
                { label: 'NPS Score', value: '72', growth: 'World Class', color: 'from-purple-400 to-pink-400' },
                { label: 'MAU', value: '2,300', growth: '+85% QoQ', color: 'from-orange-400 to-red-400' },
                { label: 'API Calls', value: '1.2B', growth: '/month', color: 'from-cyan-400 to-blue-400' },
                { label: 'Cost Saved', value: '$8.4M', growth: 'Total saved', color: 'from-yellow-400 to-amber-400' },
              ].map((metric, idx) => (
                <motion.div
                  key={idx}
                  className="p-6 bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 + idx * 0.1 }}
                >
                  <p className="text-sm text-gray-400 mb-2">{metric.label}</p>
                  <p className={`text-4xl font-bold bg-gradient-to-r ${metric.color} bg-clip-text text-transparent mb-1`}>
                    {metric.value}
                  </p>
                  <p className="text-sm text-gray-500">{metric.growth}</p>
                </motion.div>
              ))}
            </div>

            {/* Customer Logos */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              <h3 className="text-2xl font-bold text-white mb-6 text-center">Trusted by Industry Leaders</h3>
              <CompanyLogos
                companies={[
                  'OpenAI', 'Stripe', 'Notion', 'Figma',
                  'Linear', 'Vercel', 'Supabase', 'Railway'
                ]}
              />
            </motion.div>

            {/* Testimonial */}
            <motion.div
              className="mt-8 p-6 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 backdrop-blur-sm rounded-xl border border-indigo-500/30"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 1 }}
            >
              <p className="text-xl text-white text-center italic">
                "AI Cost Guardian saved us $180K in our first quarter. It's not just a tool, it's a competitive advantage."
              </p>
              <p className="text-center text-gray-400 mt-3">
                — VP Engineering, Series C AI Startup
              </p>
            </motion.div>
          </motion.div>
        </div>
      ),
    },

    // Slide 9: Team
    {
      id: 'team',
      component: (
        <div className="h-full flex flex-col px-16 py-12">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-4 mb-12">
              <div className="p-4 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-2xl border border-indigo-500/30">
                <Users className="h-10 w-10 text-indigo-400" />
              </div>
              <h2 className="text-5xl font-bold text-white">World-Class Team</h2>
            </div>

            <div className="grid grid-cols-3 gap-8 mb-8">
              {[
                { name: 'Victor Chen', role: 'CEO & Co-founder', background: 'Ex-Google, Stanford CS', expertise: '10+ years in AI/ML' },
                { name: 'Sarah Johnson', role: 'CTO & Co-founder', background: 'Ex-OpenAI, MIT PhD', expertise: 'Built infra at scale' },
                { name: 'Michael Park', role: 'VP Sales', background: 'Ex-Datadog, Snowflake', expertise: '$100M+ in enterprise deals' },
                { name: 'Emily Rodriguez', role: 'VP Engineering', background: 'Ex-Meta, Berkeley CS', expertise: 'Led 50+ engineer teams' },
                { name: 'David Kim', role: 'VP Product', background: 'Ex-Stripe, Carnegie Mellon', expertise: 'Shipped 5 B2B products' },
                { name: 'Lisa Wang', role: 'VP Marketing', background: 'Ex-Segment, HBS MBA', expertise: 'Scaled 3 startups to IPO' },
              ].map((member, idx) => (
                <motion.div
                  key={idx}
                  className="p-6 bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700"
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 + idx * 0.1 }}
                >
                  <div className="w-20 h-20 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-full mb-4 mx-auto" />
                  <h3 className="text-lg font-bold text-white text-center">{member.name}</h3>
                  <p className="text-sm text-indigo-400 text-center mb-2">{member.role}</p>
                  <p className="text-xs text-gray-400 text-center mb-1">{member.background}</p>
                  <p className="text-xs text-gray-500 text-center">{member.expertise}</p>
                </motion.div>
              ))}
            </div>

            {/* Advisors & Investors */}
            <div className="grid grid-cols-2 gap-8">
              <motion.div
                className="p-6 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 backdrop-blur-sm rounded-xl border border-blue-500/30"
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.8 }}
              >
                <h3 className="text-xl font-bold text-white mb-4">Advisory Board</h3>
                <ul className="space-y-2 text-gray-300">
                  <li>• Former CTO of Databricks</li>
                  <li>• Former VP Eng at Anthropic</li>
                  <li>• Former CFO of Snowflake</li>
                  <li>• Former Head of AI at Microsoft</li>
                </ul>
              </motion.div>

              <motion.div
                className="p-6 bg-gradient-to-br from-green-500/10 to-emerald-500/10 backdrop-blur-sm rounded-xl border border-green-500/30"
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.8 }}
              >
                <h3 className="text-xl font-bold text-white mb-4">Current Investors</h3>
                <ul className="space-y-2 text-gray-300">
                  <li>• Y Combinator (W25)</li>
                  <li>• Sequoia Scout Fund</li>
                  <li>• Angel: Founder of Vercel</li>
                  <li>• Angel: Former VP at OpenAI</li>
                </ul>
              </motion.div>
            </div>
          </motion.div>
        </div>
      ),
    },

    // Slide 10: Investment Ask
    {
      id: 'investment',
      component: (
        <div className="h-full flex flex-col px-16 py-12">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-4 mb-12">
              <div className="p-4 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-2xl border border-yellow-500/30">
                <Rocket className="h-10 w-10 text-yellow-400" />
              </div>
              <h2 className="text-5xl font-bold text-white">Seed Round Investment</h2>
            </div>

            <div className="grid grid-cols-2 gap-8 mb-8">
              {/* Raise Details */}
              <motion.div
                className="p-8 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 backdrop-blur-sm rounded-2xl border border-indigo-500/30"
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <h3 className="text-3xl font-bold text-white mb-6">The Raise</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-3 border-b border-gray-700">
                    <span className="text-gray-400">Amount</span>
                    <span className="text-2xl font-bold text-white">$4M</span>
                  </div>
                  <div className="flex justify-between items-center pb-3 border-b border-gray-700">
                    <span className="text-gray-400">Valuation</span>
                    <span className="text-2xl font-bold text-white">$18M</span>
                  </div>
                  <div className="flex justify-between items-center pb-3 border-b border-gray-700">
                    <span className="text-gray-400">Lead Investor</span>
                    <span className="text-xl font-bold text-indigo-400">Open</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Closing</span>
                    <span className="text-xl font-bold text-white">Q1 2026</span>
                  </div>
                </div>
              </motion.div>

              {/* Use of Funds */}
              <motion.div
                className="p-8 bg-gradient-to-br from-green-500/10 to-emerald-500/10 backdrop-blur-sm rounded-2xl border border-green-500/30"
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <h3 className="text-3xl font-bold text-white mb-6">Use of Funds</h3>
                <div className="space-y-3">
                  {[
                    { category: 'Engineering', percentage: 40, amount: '$1.6M' },
                    { category: 'Sales & Marketing', percentage: 35, amount: '$1.4M' },
                    { category: 'Product Development', percentage: 15, amount: '$600K' },
                    { category: 'Operations', percentage: 10, amount: '$400K' },
                  ].map((item, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-gray-300">{item.category}</span>
                        <span className="text-white font-semibold">{item.amount}</span>
                      </div>
                      <div className="w-full bg-gray-800 rounded-full h-2">
                        <motion.div
                          className="bg-gradient-to-r from-green-400 to-emerald-400 h-2 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${item.percentage}%` }}
                          transition={{ delay: 0.5 + idx * 0.1, duration: 0.8 }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Milestones */}
            <motion.div
              className="p-6 bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.9 }}
            >
              <h3 className="text-2xl font-bold text-white mb-4">18-Month Milestones</h3>
              <div className="grid grid-cols-4 gap-4">
                {[
                  { metric: 'ARR', target: '$3M' },
                  { metric: 'Customers', target: '100+' },
                  { metric: 'Team Size', target: '25+' },
                  { metric: 'Series A', target: 'Q2 2027' },
                ].map((milestone, idx) => (
                  <div key={idx} className="text-center">
                    <p className="text-sm text-gray-400 mb-2">{milestone.metric}</p>
                    <p className="text-2xl font-bold text-cyan-400">{milestone.target}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      ),
    },

    // Slide 11: Call to Action
    {
      id: 'cta',
      component: (
        <div className="h-full flex flex-col items-center justify-center text-center px-8">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl"
          >
            <div className="flex items-center justify-center mb-8">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full blur-3xl opacity-50" />
                <Sparkles className="h-24 w-24 text-white relative z-10" />
              </div>
            </div>

            <h1 className="text-6xl font-bold mb-6 bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 bg-clip-text text-transparent">
              Join Us in Building the Future of AI Operations
            </h1>

            <p className="text-2xl text-gray-300 mb-12">
              The $31B AI infrastructure market needs a purpose-built solution.
              <br />Be part of the category-defining company.
            </p>

            <div className="grid grid-cols-3 gap-6 mb-12">
              {[
                { icon: Globe, title: '$1T+ Market', desc: 'AI spend by 2030' },
                { icon: TrendingUp, title: '300% Growth', desc: 'Year-over-year' },
                { icon: Award, title: 'First Mover', desc: 'Category creator advantage' },
              ].map((point, idx) => (
                <motion.div
                  key={idx}
                  className="p-6 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 backdrop-blur-sm rounded-xl border border-indigo-500/30"
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 + idx * 0.1 }}
                >
                  <div className="p-3 bg-indigo-500/20 rounded-lg w-fit mx-auto mb-4">
                    <point.icon className="h-8 w-8 text-indigo-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">{point.title}</h3>
                  <p className="text-gray-400">{point.desc}</p>
                </motion.div>
              ))}
            </div>

            <motion.div
              className="inline-flex items-center gap-4 px-8 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl text-white font-semibold text-xl"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span>invest@aicostguardian.com</span>
              <ArrowRight className="h-6 w-6" />
            </motion.div>

            <div className="mt-12 flex items-center justify-center gap-8">
              <span className="text-gray-500">Website: aicostguardian.com</span>
              <span className="text-gray-500">•</span>
              <span className="text-gray-500">Demo: demo.aicostguardian.com</span>
            </div>
          </motion.div>
        </div>
      ),
    },
  ]

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 shadow-2xl p-8">
            {/* Logo */}
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full blur-2xl opacity-50" />
                <Shield className="h-16 w-16 text-cyan-400 relative z-10" />
              </div>
            </div>

            {/* Title */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">Investor Deck Access</h1>
              <p className="text-gray-400">AI Cost Guardian Seed Round Presentation</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-white">Access Code</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-xl text-white placeholder:text-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                    placeholder="Enter access code..."
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-red-500/20 border border-red-500/30 rounded-xl text-red-400 text-sm"
                >
                  {error}
                </motion.div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  'Verifying...'
                ) : (
                  <>
                    View Investor Deck
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>
            </form>

            {/* Footer */}
            <div className="mt-8 pt-6 border-t border-gray-700 text-center">
              <p className="text-sm text-gray-400">
                Confidential and proprietary. Do not distribute.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 overflow-hidden">
      {/* Slide Container */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -100 }}
          transition={{ duration: 0.5 }}
          className="h-full"
        >
          {slides[currentSlide].component}
        </motion.div>
      </AnimatePresence>

      {/* Navigation Controls */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 z-50">
        <button
          onClick={prevSlide}
          disabled={currentSlide === 0}
          className="p-3 bg-gray-900/80 backdrop-blur-sm border border-gray-700 rounded-xl text-white hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        <div className="flex items-center gap-2 px-6 py-3 bg-gray-900/80 backdrop-blur-sm border border-gray-700 rounded-xl">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`h-2 rounded-full transition-all ${idx === currentSlide
                ? 'w-8 bg-gradient-to-r from-blue-500 to-cyan-500'
                : 'w-2 bg-gray-600 hover:bg-gray-500'
                }`}
            />
          ))}
        </div>

        <button
          onClick={nextSlide}
          disabled={currentSlide === slides.length - 1}
          className="p-3 bg-gray-900/80 backdrop-blur-sm border border-gray-700 rounded-xl text-white hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>

      {/* Slide Counter */}
      <div className="fixed top-8 right-8 px-4 py-2 bg-gray-900/80 backdrop-blur-sm border border-gray-700 rounded-xl text-white font-medium z-50">
        {currentSlide + 1} / {slides.length}
      </div>

      {/* Exit Button */}
      <button
        onClick={handleLogout}
        className="fixed top-8 left-8 flex items-center gap-2 px-4 py-2 bg-gray-900/80 backdrop-blur-sm border border-gray-700 rounded-xl text-white hover:bg-gray-800 transition-all z-50"
      >
        <ArrowLeft className="h-5 w-5" />
        Exit
      </button>

      {/* Keyboard Hints */}
      <div className="fixed bottom-8 right-8 px-4 py-2 bg-gray-900/80 backdrop-blur-sm border border-gray-700 rounded-xl text-gray-400 text-sm z-50">
        Use ← → Space or ESC to navigate
      </div>
    </div>
  )
}