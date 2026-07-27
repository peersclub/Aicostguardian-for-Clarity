'use client'

import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import Link from 'next/link'
import {
    ArrowRight,
    BarChart3,
    Calculator,
    Cpu,
    ExternalLink,
    Lock,
    PlayCircle,
    Shield,
    Sparkles,
    TrendingDown,
    TrendingUp,
    Users,
    Zap
} from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import { getAIProviderLogo } from '@/components/ui/ai-logos'

// Real AI provider pricing data (as of 2024-2025)
const AI_PRICING_DATA = {
    'gpt-4o': { name: 'GPT-4o', provider: 'OpenAI', input: 2.50, output: 10.00, logo: 'openai' },
    'gpt-4o-mini': { name: 'GPT-4o Mini', provider: 'OpenAI', input: 0.15, output: 0.60, logo: 'openai' },
    'gpt-4-turbo': { name: 'GPT-4 Turbo', provider: 'OpenAI', input: 10.00, output: 30.00, logo: 'openai' },
    'claude-3.5-sonnet': { name: 'Claude 3.5 Sonnet', provider: 'Anthropic', input: 3.00, output: 15.00, logo: 'claude' },
    'claude-3-haiku': { name: 'Claude 3 Haiku', provider: 'Anthropic', input: 0.25, output: 1.25, logo: 'claude' },
    'gemini-1.5-pro': { name: 'Gemini 1.5 Pro', provider: 'Google', input: 1.25, output: 5.00, logo: 'gemini' },
    'gemini-1.5-flash': { name: 'Gemini 1.5 Flash', provider: 'Google', input: 0.075, output: 0.30, logo: 'gemini' },
}

// Real industry statistics with source links
const INDUSTRY_STATS = [
    {
        value: '$391B',
        label: 'Global AI Market 2025',
        source: 'Stanford AI Index',
        sourceUrl: 'https://aiindex.stanford.edu/report/',
        growth: '+35.9% CAGR'
    },
    {
        value: '78%',
        label: 'Enterprises Using AI',
        source: 'McKinsey Global Survey',
        sourceUrl: 'https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai',
        growth: '+23% YoY'
    },
    {
        value: '$85K',
        label: 'Avg Monthly AI Spend',
        source: 'Enterprise AI Report',
        sourceUrl: 'https://www.artificialintelligence-news.com/',
        growth: '+36% vs 2024'
    },
    {
        value: '74%',
        label: 'Achieve ROI in Year 1',
        source: 'McKinsey 2025',
        sourceUrl: 'https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai',
        growth: null
    },
]

export default function UserJourneyPage() {
    const containerRef = useRef<HTMLDivElement>(null)
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ['start start', 'end end']
    })

    // Interactive calculator state
    const [monthlyTokens, setMonthlyTokens] = useState(10)
    const [selectedModel, setSelectedModel] = useState<keyof typeof AI_PRICING_DATA>('gpt-4o')
    const [optimizedModel, setOptimizedModel] = useState<keyof typeof AI_PRICING_DATA>('gpt-4o-mini')

    const calculateCost = (model: keyof typeof AI_PRICING_DATA, tokens: number) => {
        const pricing = AI_PRICING_DATA[model]
        const inputCost = (tokens * 0.6) * pricing.input
        const outputCost = (tokens * 0.4) * pricing.output
        return inputCost + outputCost
    }

    const currentCost = calculateCost(selectedModel, monthlyTokens)
    const optimizedCost = calculateCost(optimizedModel, monthlyTokens)
    const savings = currentCost - optimizedCost
    const savingsPercent = currentCost > 0 ? ((savings / currentCost) * 100).toFixed(0) : '0'

    // --- FIXED SCROLL RANGES ---
    // 7 sections total. Each section gets ~14% of scroll.
    // Section visible: fade in at start, stay visible, fade out at end.
    // [fadeInStart, fullyVisible, fadeOutEnd]
    const section1Opacity = useTransform(scrollYProgress, [0, 0.02, 0.12, 0.14], [1, 1, 1, 0])
    const section2Opacity = useTransform(scrollYProgress, [0.12, 0.14, 0.26, 0.28], [0, 1, 1, 0])
    const section3Opacity = useTransform(scrollYProgress, [0.26, 0.28, 0.40, 0.42], [0, 1, 1, 0])
    const section4Opacity = useTransform(scrollYProgress, [0.40, 0.42, 0.54, 0.56], [0, 1, 1, 0])
    const section5Opacity = useTransform(scrollYProgress, [0.54, 0.56, 0.68, 0.70], [0, 1, 1, 0])
    const section6Opacity = useTransform(scrollYProgress, [0.68, 0.70, 0.82, 0.84], [0, 1, 1, 0])
    const section7Opacity = useTransform(scrollYProgress, [0.82, 0.84, 1], [0, 1, 1])

    return (
        <div ref={containerRef} className="min-h-[700vh] bg-black text-white selection:bg-violet-500/30">
            {/* Fixed Header */}
            <header className="fixed top-0 left-0 right-0 z-50 p-6 flex justify-between items-center backdrop-blur-sm bg-black/50">
                <Link href="/">
                    <Logo size="md" variant="white" className="h-8 md:h-10 text-white" />
                </Link>
                <div className="flex gap-4">
                    <Link href="/auth/signin" className="text-sm font-medium hover:text-white/80 transition-colors">
                        Sign In
                    </Link>
                    <Link href="/auth/signup" className="px-4 py-2 bg-white text-black text-sm font-bold rounded-full hover:bg-white/90 transition-all">
                        Get Started
                    </Link>
                </div>
            </header>

            {/* Section 1: Hero */}
            <section className="h-screen sticky top-0 flex items-center justify-center overflow-hidden">
                <motion.div
                    style={{ opacity: section1Opacity }}
                    className="absolute inset-0 flex items-center justify-center"
                >
                    <div className="absolute inset-0 bg-gradient-to-b from-violet-950/20 to-black pointer-events-none" />
                    <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
                        <div className="space-y-8 z-10">
                            <div>
                                <h2 className="text-xl font-medium text-violet-400 mb-4 tracking-wider uppercase">The AI Paradox</h2>
                                <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6">
                                    Powerful AI.<br />
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-400">
                                        Chaotic Costs.
                                    </span>
                                </h1>
                                <p className="text-xl text-gray-400 leading-relaxed max-w-lg">
                                    Your team is innovating faster than ever.
                                    But your bills are growing even faster—and no one knows why.
                                </p>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                {INDUSTRY_STATS.slice(0, 2).map((stat, i) => (
                                    <a key={i} href={stat.sourceUrl} target="_blank" rel="noopener noreferrer" className="bg-gray-900/50 border border-gray-800 rounded-xl p-4 hover:border-violet-500/50 transition-colors group block">
                                        <div className="text-2xl font-bold text-white">{stat.value}</div>
                                        <div className="text-sm text-gray-400">{stat.label}</div>
                                        <div className="text-xs text-violet-400 mt-1 flex items-center gap-1 group-hover:underline">
                                            {stat.source} <ExternalLink className="w-3 h-3" />
                                        </div>
                                    </a>
                                ))}
                            </div>
                        </div>
                        <div className="relative h-[400px] w-full flex items-center justify-center z-0">
                            <motion.div animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }} className="absolute w-[300px] h-[300px] rounded-full border border-violet-500/20" />
                            <motion.div animate={{ rotate: -360 }} transition={{ duration: 15, repeat: Infinity, ease: "linear" }} className="absolute w-[200px] h-[200px] rounded-full border border-purple-500/30" />
                            <div className="relative z-10 bg-gradient-to-br from-violet-900 to-black p-8 rounded-2xl border border-violet-800 shadow-2xl shadow-violet-900/50">
                                <Cpu className="w-16 h-16 text-white mb-4" />
                                <div className="text-4xl font-mono font-bold text-white">$42,000</div>
                                <div className="text-red-400 text-sm font-mono mt-2 flex items-center gap-1">
                                    <TrendingUp className="w-4 h-4" /> +128% vs last month
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gray-500">
                        <span className="text-xs uppercase tracking-widest">Scroll to Explore</span>
                        <ArrowRight className="w-5 h-5 rotate-90 animate-bounce" />
                    </div>
                </motion.div>
            </section>

            {/* Section 2: Industry Reality */}
            <section className="h-screen sticky top-0 flex items-center justify-center overflow-hidden">
                <motion.div style={{ opacity: section2Opacity }} className="max-w-6xl mx-auto px-6 z-10">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl md:text-6xl font-bold mb-4">The Industry Reality</h2>
                        <p className="text-xl text-gray-400 max-w-2xl mx-auto">AI spending is exploding. Here's what the data says.</p>
                    </div>
                    <div className="grid md:grid-cols-4 gap-6">
                        {INDUSTRY_STATS.map((stat, i) => (
                            <a key={i} href={stat.sourceUrl} target="_blank" rel="noopener noreferrer" className="bg-gradient-to-br from-gray-900 to-gray-950 border border-gray-800 rounded-2xl p-6 text-center hover:border-violet-500/50 transition-colors group block">
                                <div className="text-4xl font-bold text-white mb-2 group-hover:text-violet-400 transition-colors">{stat.value}</div>
                                <div className="text-sm text-gray-400 mb-3">{stat.label}</div>
                                {stat.growth && (
                                    <div className="inline-flex items-center gap-1 px-2 py-1 bg-green-500/10 border border-green-500/30 rounded-full text-xs text-green-400">
                                        <TrendingUp className="w-3 h-3" />{stat.growth}
                                    </div>
                                )}
                                <div className="text-xs text-gray-600 mt-3 flex items-center justify-center gap-1 group-hover:text-violet-400">
                                    {stat.source} <ExternalLink className="w-3 h-3" />
                                </div>
                            </a>
                        ))}
                    </div>
                </motion.div>
            </section>

            {/* Section 3: Pricing Maze */}
            <section className="h-screen sticky top-0 flex items-center justify-center overflow-hidden">
                <motion.div style={{ opacity: section3Opacity }} className="max-w-6xl mx-auto px-6 z-10">
                    <div className="text-center mb-8">
                        <h2 className="text-4xl md:text-6xl font-bold mb-4">The Pricing Maze</h2>
                        <p className="text-xl text-gray-400 max-w-2xl mx-auto">Every provider. Different pricing. Constantly changing.</p>
                    </div>
                    <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {Object.entries(AI_PRICING_DATA).map(([key, model]) => (
                            <div key={key} className="bg-gray-900/80 border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition-all">
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="w-6 h-6">{getAIProviderLogo(model.logo, 'w-6 h-6')}</div>
                                    <span className="text-sm font-medium text-white">{model.name}</span>
                                </div>
                                <div className="space-y-1 text-xs">
                                    <div className="flex justify-between text-gray-400"><span>Input</span><span className="text-white font-mono">${model.input}/1M</span></div>
                                    <div className="flex justify-between text-gray-400"><span>Output</span><span className="text-white font-mono">${model.output}/1M</span></div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-8 text-center">
                        <Link href="/models" className="text-gray-500 text-sm hover:text-violet-400 inline-flex items-center gap-1">
                            Pricing as of Jan 2025. View All Model Pricing <ArrowRight className="w-3 h-3" />
                        </Link>
                    </div>
                </motion.div>
            </section>

            {/* Section 4: Interactive Calculator */}
            <section className="h-screen sticky top-0 flex items-center justify-center overflow-hidden">
                <motion.div style={{ opacity: section4Opacity }} className="max-w-5xl mx-auto px-6 z-10 w-full">
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-400 mb-4">
                            <Calculator className="w-4 h-4" /><span className="text-sm font-medium">Interactive Calculator</span>
                        </div>
                        <h2 className="text-4xl md:text-5xl font-bold mb-4">See Your Potential Savings</h2>
                    </div>
                    <div className="bg-gray-900/80 backdrop-blur-xl border border-gray-800 rounded-3xl p-8">
                        <div className="grid md:grid-cols-2 gap-8">
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm text-gray-400 mb-2">Monthly Token Usage (Millions)</label>
                                    <input type="range" min="1" max="100" value={monthlyTokens} onChange={(e) => setMonthlyTokens(Number(e.target.value))} className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-violet-500" />
                                    <div className="text-3xl font-bold text-white mt-2">{monthlyTokens}M tokens/month</div>
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-2">Current Model</label>
                                    <select value={selectedModel} onChange={(e) => setSelectedModel(e.target.value as keyof typeof AI_PRICING_DATA)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-violet-500 focus:outline-none">
                                        {Object.entries(AI_PRICING_DATA).map(([key, model]) => (<option key={key} value={key}>{model.name} ({model.provider})</option>))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-2">Optimized Model</label>
                                    <select value={optimizedModel} onChange={(e) => setOptimizedModel(e.target.value as keyof typeof AI_PRICING_DATA)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-violet-500 focus:outline-none">
                                        {Object.entries(AI_PRICING_DATA).map(([key, model]) => (<option key={key} value={key}>{model.name} ({model.provider})</option>))}
                                    </select>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6">
                                    <div className="text-sm text-red-400 mb-1">Current Monthly Cost</div>
                                    <div className="text-4xl font-bold text-red-400">${currentCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                                </div>
                                <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-6">
                                    <div className="text-sm text-green-400 mb-1">Optimized Monthly Cost</div>
                                    <div className="text-4xl font-bold text-green-400">${optimizedCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                                </div>
                                <div className="bg-violet-500/10 border border-violet-500/30 rounded-xl p-6">
                                    <div className="text-sm text-violet-400 mb-1">Your Annual Savings</div>
                                    <div className="text-4xl font-bold text-violet-400">${(savings * 12).toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                                    <div className="text-xs text-gray-400 mt-1">{savingsPercent}% reduction</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </section>

            {/* Section 5: Unified Platform */}
            <section className="h-screen sticky top-0 flex items-center justify-center overflow-hidden">
                <motion.div style={{ opacity: section5Opacity }} className="flex flex-col items-center z-20 max-w-4xl mx-auto px-6 text-center">
                    <div className="mb-12 relative">
                        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(139,92,246,0.5)]">
                            <Logo size="sm" className="h-10 text-black" />
                        </div>
                    </div>
                    <h2 className="text-4xl md:text-6xl font-bold mb-6">One Platform. Total Clarity.</h2>
                    <p className="text-2xl text-gray-300 mb-8">Connect all your AI providers in minutes. See everything in one place.</p>
                    <div className="flex gap-4 justify-center flex-wrap">
                        {['openai', 'claude', 'gemini', 'grok', 'perplexity'].map((provider) => (
                            <div key={provider} className="w-14 h-14 bg-gray-900 border border-gray-800 rounded-xl flex items-center justify-center hover:border-violet-500/50 transition-colors">
                                {getAIProviderLogo(provider, 'w-8 h-8')}
                            </div>
                        ))}
                    </div>
                </motion.div>
            </section>

            {/* Section 6: Dashboard Preview */}
            <section className="h-screen sticky top-0 flex items-center justify-center overflow-hidden">
                <motion.div style={{ opacity: section6Opacity }} className="w-full max-w-6xl px-6 z-10">
                    <div className="bg-gray-900/80 backdrop-blur-xl border border-gray-800 rounded-3xl p-8 shadow-2xl ring-1 ring-white/10">
                        <div className="flex justify-between items-center mb-8 border-b border-gray-800 pb-4">
                            <h3 className="text-2xl font-bold flex items-center gap-2"><BarChart3 className="text-violet-400" />Real-Time Analytics</h3>
                            <div className="flex gap-2">
                                <div className="w-3 h-3 rounded-full bg-red-500/20" />
                                <div className="w-3 h-3 rounded-full bg-yellow-500/20" />
                                <div className="w-3 h-3 rounded-full bg-green-500" />
                            </div>
                        </div>
                        <div className="grid md:grid-cols-4 gap-4">
                            <div className="bg-black/50 p-6 rounded-xl border border-gray-800">
                                <p className="text-sm text-gray-500 mb-2">Tokens Today</p>
                                <div className="text-3xl font-bold">2.4M</div>
                                <div className="text-sm text-green-400 mt-2 flex items-center gap-1"><TrendingDown className="w-4 h-4" /> -8%</div>
                            </div>
                            <div className="bg-black/50 p-6 rounded-xl border border-gray-800">
                                <p className="text-sm text-gray-500 mb-2">Active Users</p>
                                <div className="text-3xl font-bold">47</div>
                                <div className="text-sm text-blue-400 mt-2 flex items-center gap-1"><Users className="w-4 h-4" /> 12 online</div>
                            </div>
                            <div className="bg-black/50 p-6 rounded-xl border border-gray-800">
                                <p className="text-sm text-gray-500 mb-2">Cost Today</p>
                                <div className="text-3xl font-bold">$127</div>
                                <div className="text-sm text-green-400 mt-2">Under budget ✓</div>
                            </div>
                            <div className="bg-black/50 p-6 rounded-xl border border-gray-800">
                                <p className="text-sm text-gray-500 mb-2">Savings MTD</p>
                                <div className="text-3xl font-bold text-violet-400">$1,847</div>
                            </div>
                        </div>
                    </div>
                    <div className="text-center mt-8">
                        <h2 className="text-3xl font-bold mb-2">Complete Visibility. Total Control.</h2>
                        <p className="text-lg text-gray-400">Set limits, get alerts, enforce policies.</p>
                    </div>
                </motion.div>
            </section>

            {/* Section 7: Final CTA */}
            <section className="h-screen sticky top-0 flex items-center justify-center bg-black relative">
                <div className="absolute inset-0 bg-gradient-to-t from-violet-950/40 to-black pointer-events-none" />
                <motion.div style={{ opacity: section7Opacity }} className="text-center z-10 px-6">
                    <h2 className="text-5xl md:text-8xl font-bold mb-8 tracking-tight">Start Saving Today.</h2>
                    <p className="text-xl md:text-2xl text-gray-400 mb-12 max-w-2xl mx-auto">Join 500+ engineering teams who have regained control of their AI stack.</p>
                    <div className="flex flex-col sm:flex-row gap-6 justify-center">
                        <Link href="/auth/signup">
                            <button className="px-10 py-5 bg-white text-black text-lg font-bold rounded-full hover:scale-105 transition-transform flex items-center justify-center gap-3">
                                Get Started Free <ArrowRight className="w-5 h-5" />
                            </button>
                        </Link>
                        <Link href="/demo">
                            <button className="px-10 py-5 bg-transparent border border-gray-700 text-white text-lg font-medium rounded-full hover:bg-white/10 transition-colors flex items-center justify-center gap-3">
                                <PlayCircle className="w-5 h-5" /> Watch Demo
                            </button>
                        </Link>
                    </div>
                    <div className="mt-20 flex gap-8 justify-center text-gray-600 flex-wrap">
                        <div className="flex items-center gap-2"><Shield className="w-4 h-4" /> SOC 2 Type II</div>
                        <div className="flex items-center gap-2"><Lock className="w-4 h-4" /> HIPAA Compliant</div>
                        <div className="flex items-center gap-2"><Zap className="w-4 h-4" /> 99.99% Uptime</div>
                    </div>
                </motion.div>
            </section>
        </div>
    )
}
