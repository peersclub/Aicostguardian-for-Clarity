'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Lock, ArrowRight, Eye, EyeOff, Building2, TrendingUp, Shield, Users, Sparkles, BarChart3, Zap, DollarSign, CheckCircle2, ArrowLeft, ChevronRight, ChevronLeft } from 'lucide-react'
import Image from 'next/image'

export const dynamic = 'force-dynamic'

export default function PitchDeckPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [currentSlide, setCurrentSlide] = useState(0)

  // Check if user is already authenticated
  useEffect(() => {
    const token = sessionStorage.getItem('pitch_token')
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
        body: JSON.stringify({ name: 'assetworks', password }),
      })

      const data = await response.json()

      if (data.success) {
        sessionStorage.setItem('pitch_token', data.token)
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
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full blur-3xl opacity-50" />
                <Building2 className="h-32 w-32 text-white relative z-10" />
              </div>
            </div>
            <h1 className="text-7xl font-bold mb-6 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              AssetWorks
            </h1>
            <p className="text-3xl text-gray-300 mb-4">AI-Powered Financial Analytics Platform</p>
            <p className="text-xl text-gray-400">Transforming Enterprise Asset Management</p>
            <div className="mt-12 flex items-center justify-center gap-4">
              <div className="h-1 w-20 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full" />
              <Sparkles className="h-6 w-6 text-indigo-400" />
              <div className="h-1 w-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" />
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
                <Shield className="h-10 w-10 text-red-400" />
              </div>
              <h2 className="text-5xl font-bold text-gray-900 dark:text-white">The Problem</h2>
            </div>

            <div className="space-y-8">
              <motion.div
                className="flex items-start gap-6 p-6 bg-gray-800/30 backdrop-blur-sm rounded-2xl border border-gray-200 dark:border-gray-700"
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <div className="flex-shrink-0 w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
                  <span className="text-2xl font-bold text-red-400">1</span>
                </div>
                <div>
                  <h3 className="text-2xl font-semibold text-white mb-3">Manual Financial Reporting</h3>
                  <p className="text-xl text-gray-400">
                    CFOs and financial teams spend countless hours manually compiling reports from disparate systems, leading to delays and potential errors.
                  </p>
                </div>
              </motion.div>

              <motion.div
                className="flex items-start gap-6 p-6 bg-gray-800/30 backdrop-blur-sm rounded-2xl border border-gray-200 dark:border-gray-700"
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <div className="flex-shrink-0 w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
                  <span className="text-2xl font-bold text-red-400">2</span>
                </div>
                <div>
                  <h3 className="text-2xl font-semibold text-white mb-3">Lack of Real-Time Insights</h3>
                  <p className="text-xl text-gray-400">
                    Traditional BI tools provide historical data but fail to deliver actionable insights when decisions need to be made quickly.
                  </p>
                </div>
              </motion.div>

              <motion.div
                className="flex items-start gap-6 p-6 bg-gray-800/30 backdrop-blur-sm rounded-2xl border border-gray-200 dark:border-gray-700"
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                <div className="flex-shrink-0 w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
                  <span className="text-2xl font-bold text-red-400">3</span>
                </div>
                <div>
                  <h3 className="text-2xl font-semibold text-white mb-3">Complex Asset Management</h3>
                  <p className="text-xl text-gray-400">
                    Managing assets across multiple locations, departments, and lifecycles is overwhelming without intelligent automation.
                  </p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      ),
    },

    // Slide 3: Solution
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
                <Sparkles className="h-10 w-10 text-indigo-400" />
              </div>
              <h2 className="text-5xl font-bold text-gray-900 dark:text-white">Our Solution</h2>
            </div>

            <div className="grid grid-cols-2 gap-8">
              <motion.div
                className="p-8 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 backdrop-blur-sm rounded-2xl border border-indigo-500/30"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 bg-indigo-500/20 rounded-xl">
                    <TrendingUp className="h-8 w-8 text-indigo-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">AI-Powered Analytics</h3>
                </div>
                <p className="text-lg text-gray-700 dark:text-gray-300">
                  Natural language queries transform complex data into instant, executive-ready insights using advanced AI models.
                </p>
              </motion.div>

              <motion.div
                className="p-8 bg-gradient-to-br from-purple-500/10 to-pink-500/10 backdrop-blur-sm rounded-2xl border border-purple-500/30"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 bg-purple-500/20 rounded-xl">
                    <Zap className="h-8 w-8 text-purple-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Real-Time Reporting</h3>
                </div>
                <p className="text-lg text-gray-700 dark:text-gray-300">
                  Automated report generation with live data synchronization ensures decision-makers always have current information.
                </p>
              </motion.div>

              <motion.div
                className="p-8 bg-gradient-to-br from-green-500/10 to-emerald-500/10 backdrop-blur-sm rounded-2xl border border-green-500/30"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 bg-green-500/20 rounded-xl">
                    <BarChart3 className="h-8 w-8 text-green-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Unified Dashboard</h3>
                </div>
                <p className="text-lg text-gray-700 dark:text-gray-300">
                  Consolidate all financial and asset data into a single, intuitive interface with customizable views for every stakeholder.
                </p>
              </motion.div>

              <motion.div
                className="p-8 bg-gradient-to-br from-orange-500/10 to-red-500/10 backdrop-blur-sm rounded-2xl border border-orange-500/30"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 bg-orange-500/20 rounded-xl">
                    <Shield className="h-8 w-8 text-orange-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Enterprise Security</h3>
                </div>
                <p className="text-lg text-gray-700 dark:text-gray-300">
                  Bank-level encryption, role-based access control, and comprehensive audit trails protect sensitive financial data.
                </p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      ),
    },

    // Slide 4: Key Features
    {
      id: 'features',
      component: (
        <div className="h-full flex flex-col px-16 py-12">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-4 mb-12">
              <div className="p-4 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-2xl border border-blue-500/30">
                <Zap className="h-10 w-10 text-blue-400" />
              </div>
              <h2 className="text-5xl font-bold text-gray-900 dark:text-white">Key Features</h2>
            </div>

            <div className="grid grid-cols-3 gap-6">
              {[
                { icon: TrendingUp, title: 'Conversational Analytics', desc: 'Ask questions in plain English, get instant financial insights' },
                { icon: BarChart3, title: 'Custom Dashboards', desc: 'Build personalized views for different departments and roles' },
                { icon: Users, title: 'Team Collaboration', desc: 'Share insights, annotate reports, and work together seamlessly' },
                { icon: Shield, title: 'Compliance Ready', desc: 'Built-in SOX, GAAP, and IFRS compliance frameworks' },
                { icon: DollarSign, title: 'Cost Optimization', desc: 'AI-driven recommendations to reduce asset costs by up to 30%' },
                { icon: CheckCircle2, title: 'Asset Lifecycle', desc: 'Track assets from acquisition to disposal with predictive maintenance' },
              ].map((feature, idx) => (
                <motion.div
                  key={idx}
                  className="p-6 bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-gray-700 hover:border-indigo-500/50 transition-all"
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <div className="p-3 bg-indigo-500/20 rounded-lg w-fit mb-4">
                    <feature.icon className="h-6 w-6 text-indigo-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-gray-600 dark:text-gray-400">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      ),
    },

    // Slide 5: Market Opportunity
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
                <TrendingUp className="h-10 w-10 text-green-400" />
              </div>
              <h2 className="text-5xl font-bold text-gray-900 dark:text-white">Market Opportunity</h2>
            </div>

            <div className="grid grid-cols-2 gap-12">
              <div>
                <div className="space-y-8">
                  <motion.div
                    className="p-8 bg-gradient-to-br from-green-500/10 to-emerald-500/10 backdrop-blur-sm rounded-2xl border border-green-500/30"
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <div className="text-6xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent mb-2">
                      $38.5B
                    </div>
                    <p className="text-xl text-gray-700 dark:text-gray-300">Global Asset Management Software Market (2024)</p>
                    <p className="text-sm text-gray-400 mt-2">Expected CAGR: 12.3% through 2030</p>
                  </motion.div>

                  <motion.div
                    className="p-8 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 backdrop-blur-sm rounded-2xl border border-blue-500/30"
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    <div className="text-6xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent mb-2">
                      68%
                    </div>
                    <p className="text-xl text-gray-700 dark:text-gray-300">of CFOs report inefficient financial reporting processes</p>
                    <p className="text-sm text-gray-400 mt-2">Source: Gartner CFO Survey 2024</p>
                  </motion.div>
                </div>
              </div>

              <div className="flex flex-col justify-center">
                <h3 className="text-3xl font-bold text-white mb-8">Target Segments</h3>
                <div className="space-y-4">
                  {[
                    { name: 'Enterprise Manufacturing', size: '$12.5B TAM', growth: '+15% YoY' },
                    { name: 'Healthcare Systems', size: '$8.2B TAM', growth: '+18% YoY' },
                    { name: 'Government & Public Sector', size: '$7.8B TAM', growth: '+10% YoY' },
                    { name: 'Financial Services', size: '$6.1B TAM', growth: '+14% YoY' },
                    { name: 'Real Estate & Facilities', size: '$3.9B TAM', growth: '+12% YoY' },
                  ].map((segment, idx) => (
                    <motion.div
                      key={idx}
                      className="flex items-center justify-between p-4 bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-gray-700"
                      initial={{ x: 50, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.2 + idx * 0.1 }}
                    >
                      <div>
                        <p className="text-lg font-semibold text-gray-900 dark:text-white">{segment.name}</p>
                        <p className="text-sm text-gray-400">{segment.size}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-green-400 font-semibold">{segment.growth}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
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
            <div className="flex items-center gap-4 mb-12">
              <div className="p-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl border border-purple-500/30">
                <DollarSign className="h-10 w-10 text-purple-400" />
              </div>
              <h2 className="text-5xl font-bold text-gray-900 dark:text-white">Revenue Model</h2>
            </div>

            <div className="grid grid-cols-3 gap-8 mb-12">
              {[
                {
                  tier: 'Starter',
                  price: '$299',
                  period: 'per month',
                  features: ['Up to 10 users', '1,000 assets tracked', 'Basic reporting', 'Email support'],
                  gradient: 'from-blue-500/10 to-cyan-500/10',
                  border: 'border-blue-500/30',
                },
                {
                  tier: 'Professional',
                  price: '$999',
                  period: 'per month',
                  features: ['Up to 100 users', '10,000 assets tracked', 'Advanced AI analytics', 'Priority support', 'Custom integrations'],
                  gradient: 'from-indigo-500/10 to-purple-500/10',
                  border: 'border-indigo-500/30',
                  popular: true,
                },
                {
                  tier: 'Enterprise',
                  price: 'Custom',
                  period: 'contact sales',
                  features: ['Unlimited users', 'Unlimited assets', 'White-label options', 'Dedicated account manager', 'On-premise deployment'],
                  gradient: 'from-purple-500/10 to-pink-500/10',
                  border: 'border-purple-500/30',
                },
              ].map((plan, idx) => (
                <motion.div
                  key={idx}
                  className={`relative p-8 bg-gradient-to-br ${plan.gradient} backdrop-blur-sm rounded-2xl border ${plan.border} ${plan.popular ? 'ring-2 ring-indigo-500/50' : ''}`}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: idx * 0.2 }}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full text-sm font-semibold text-gray-900 dark:text-white">
                      Most Popular
                    </div>
                  )}
                  <h3 className="text-2xl font-bold text-white mb-4">{plan.tier}</h3>
                  <div className="mb-6">
                    <span className="text-5xl font-bold text-gray-900 dark:text-white">{plan.price}</span>
                    <span className="text-gray-400 ml-2">{plan.period}</span>
                  </div>
                  <ul className="space-y-3">
                    {plan.features.map((feature, fidx) => (
                      <li key={fidx} className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                        <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>

            <div className="grid grid-cols-4 gap-6">
              {[
                { label: 'ARR Target Year 1', value: '$2.5M', color: 'from-blue-400 to-cyan-400' },
                { label: 'Customer LTV', value: '$145K', color: 'from-green-400 to-emerald-400' },
                { label: 'CAC Payback', value: '8 months', color: 'from-purple-400 to-pink-400' },
                { label: 'Gross Margin', value: '82%', color: 'from-orange-400 to-red-400' },
              ].map((metric, idx) => (
                <motion.div
                  key={idx}
                  className="p-6 bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-gray-700 text-center"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.6 + idx * 0.1 }}
                >
                  <p className="text-sm text-gray-400 mb-2">{metric.label}</p>
                  <p className={`text-3xl font-bold bg-gradient-to-r ${metric.color} bg-clip-text text-transparent`}>
                    {metric.value}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      ),
    },

    // Slide 7: Competitive Advantage
    {
      id: 'competitive-advantage',
      component: (
        <div className="h-full flex flex-col px-16 py-12">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-4 mb-12">
              <div className="p-4 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-2xl border border-yellow-500/30">
                <Sparkles className="h-10 w-10 text-yellow-400" />
              </div>
              <h2 className="text-5xl font-bold text-gray-900 dark:text-white">Why We Win</h2>
            </div>

            <div className="grid grid-cols-2 gap-8">
              <motion.div
                className="p-8 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 backdrop-blur-sm rounded-2xl border border-indigo-500/30"
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <h3 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                  <CheckCircle2 className="h-8 w-8 text-green-400" />
                  AssetWorks AI
                </h3>
                <ul className="space-y-4 text-lg">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 text-green-400 flex-shrink-0 mt-1" />
                    <span className="text-gray-700 dark:text-gray-300"><strong className="text-white">AI-First Design:</strong> Built from ground up with LLMs for natural language querying</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 text-green-400 flex-shrink-0 mt-1" />
                    <span className="text-gray-700 dark:text-gray-300"><strong className="text-white">Real-Time Intelligence:</strong> Live data sync with predictive analytics engine</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 text-green-400 flex-shrink-0 mt-1" />
                    <span className="text-gray-700 dark:text-gray-300"><strong className="text-white">Modern UX:</strong> Consumer-grade interface with zero training required</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 text-green-400 flex-shrink-0 mt-1" />
                    <span className="text-gray-700 dark:text-gray-300"><strong className="text-white">Rapid ROI:</strong> Customers see value within 30 days of deployment</span>
                  </li>
                </ul>
              </motion.div>

              <motion.div
                className="p-8 bg-gradient-to-br from-gray-700/10 to-gray-800/10 backdrop-blur-sm rounded-2xl border border-gray-200 dark:border-gray-700"
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <h3 className="text-3xl font-bold text-gray-400 mb-6">Traditional Competitors</h3>
                <ul className="space-y-4 text-lg">
                  <li className="flex items-start gap-3 opacity-60">
                    <div className="h-6 w-6 rounded-full border-2 border-red-400 flex-shrink-0 mt-1" />
                    <span className="text-gray-500">Legacy interfaces requiring extensive training</span>
                  </li>
                  <li className="flex items-start gap-3 opacity-60">
                    <div className="h-6 w-6 rounded-full border-2 border-red-400 flex-shrink-0 mt-1" />
                    <span className="text-gray-500">Static reports updated quarterly or monthly</span>
                  </li>
                  <li className="flex items-start gap-3 opacity-60">
                    <div className="h-6 w-6 rounded-full border-2 border-red-400 flex-shrink-0 mt-1" />
                    <span className="text-gray-500">Complex implementations taking 6-12 months</span>
                  </li>
                  <li className="flex items-start gap-3 opacity-60">
                    <div className="h-6 w-6 rounded-full border-2 border-red-400 flex-shrink-0 mt-1" />
                    <span className="text-gray-500">No AI capabilities or require expensive add-ons</span>
                  </li>
                </ul>
              </motion.div>
            </div>

            <motion.div
              className="mt-8 p-8 bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-sm rounded-2xl border border-green-500/30"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <h3 className="text-2xl font-bold text-white mb-4">Proven Results</h3>
              <div className="grid grid-cols-4 gap-6">
                {[
                  { metric: '70%', label: 'Reduction in report generation time' },
                  { metric: '45%', label: 'Decrease in compliance violations' },
                  { metric: '30%', label: 'Lower total cost of ownership' },
                  { metric: '98%', label: 'Customer satisfaction rate' },
                ].map((stat, idx) => (
                  <div key={idx} className="text-center">
                    <p className="text-4xl font-bold text-green-400 mb-2">{stat.metric}</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300">{stat.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      ),
    },

    // Slide 8: Call to Action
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
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full blur-3xl opacity-50" />
                <Sparkles className="h-24 w-24 text-white relative z-10" />
              </div>
            </div>

            <h1 className="text-6xl font-bold mb-6 text-gray-900 dark:text-white">
              Ready to Transform Your Financial Operations?
            </h1>

            <p className="text-2xl text-gray-300 mb-12">
              Join forward-thinking CFOs who are leveraging AI to make smarter, faster decisions.
            </p>

            <div className="grid grid-cols-3 gap-6 mb-12">
              {[
                { icon: Users, title: 'Schedule a Demo', desc: 'See AssetWorks in action' },
                { icon: TrendingUp, title: 'Start Free Trial', desc: '30-day full-featured trial' },
                { icon: Shield, title: 'Enterprise Consultation', desc: 'Custom solution design' },
              ].map((action, idx) => (
                <motion.div
                  key={idx}
                  className="p-6 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 backdrop-blur-sm rounded-xl border border-indigo-500/30 hover:border-indigo-500/50 transition-all cursor-pointer"
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 + idx * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                >
                  <div className="p-3 bg-indigo-500/20 rounded-lg w-fit mx-auto mb-4">
                    <action.icon className="h-8 w-8 text-indigo-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">{action.title}</h3>
                  <p className="text-gray-600 dark:text-gray-400">{action.desc}</p>
                </motion.div>
              ))}
            </div>

            <motion.div
              className="inline-flex items-center gap-4 px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl text-white font-semibold text-xl cursor-pointer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span>Contact: hello@assetworks.ai</span>
              <ArrowRight className="h-6 w-6" />
            </motion.div>

            <p className="text-gray-400 mt-12 text-lg">
              AssetWorks • Transforming Enterprise Finance with AI
            </p>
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
          <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-200 dark:border-gray-700 shadow-2xl p-8">
            {/* Logo */}
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full blur-2xl opacity-50" />
                <Lock className="h-16 w-16 text-indigo-400 relative z-10" />
              </div>
            </div>

            {/* Title */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">Pitch Deck Access</h1>
              <p className="text-gray-600 dark:text-gray-400">Enter password to view AssetWorks presentation</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900 dark:text-white">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-xl text-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
                    placeholder="Enter password..."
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
                className="w-full px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  'Verifying...'
                ) : (
                  <>
                    Access Pitch Deck
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>
            </form>

            {/* Footer */}
            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 text-center">
              <p className="text-sm text-gray-400">
                This presentation is confidential and intended for authorized viewers only.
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
          className="p-3 bg-gray-900/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-xl text-white hover:bg-gray-100 dark:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        <div className="flex items-center gap-2 px-6 py-3 bg-gray-900/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-xl">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`h-2 rounded-full transition-all ${
                idx === currentSlide
                  ? 'w-8 bg-gradient-to-r from-indigo-500 to-purple-500'
                  : 'w-2 bg-gray-600 hover:bg-gray-500'
              }`}
            />
          ))}
        </div>

        <button
          onClick={nextSlide}
          disabled={currentSlide === slides.length - 1}
          className="p-3 bg-gray-900/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-xl text-white hover:bg-gray-100 dark:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>

      {/* Slide Counter */}
      <div className="fixed top-8 right-8 px-4 py-2 bg-gray-900/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-xl text-white font-medium z-50">
        {currentSlide + 1} / {slides.length}
      </div>

      {/* Exit Button */}
      <button
        onClick={() => {
          sessionStorage.removeItem('pitch_token')
          setIsAuthenticated(false)
          setCurrentSlide(0)
        }}
        className="fixed top-8 left-8 flex items-center gap-2 px-4 py-2 bg-gray-900/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-xl text-white hover:bg-gray-100 dark:bg-gray-800 transition-all z-50"
      >
        <ArrowLeft className="h-5 w-5" />
        Exit
      </button>

      {/* Keyboard Hints */}
      <div className="fixed bottom-8 right-8 px-4 py-2 bg-gray-900/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-xl text-gray-400 text-sm z-50">
        Use ← → or Space to navigate
      </div>
    </div>
  )
}
