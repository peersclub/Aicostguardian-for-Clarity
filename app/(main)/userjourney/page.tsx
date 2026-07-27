'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import {
    ArrowLeft,
    ArrowRight,
    BarChart3,
    Bell,
    CheckCircle,
    Key,
    LayoutDashboard,
    MessageSquare,
    Sparkles,
    Users,
    Zap
} from 'lucide-react'
import { Logo } from '@/components/ui/Logo'

// Journey steps with unified violet theme
const JOURNEY_STEPS = [
    {
        id: 1,
        title: 'Connect Your APIs',
        subtitle: 'Step 1',
        icon: Key,
        description: 'Add your API keys from OpenAI, Anthropic, Google, and 20+ providers. Our secure vault encrypts and stores them safely.',
        details: [
            'One-click OAuth integration for major providers',
            'AES-256 encryption for all stored keys',
            'Automatic detection of usage and spending',
            'Support for multiple keys per provider'
        ],
        mockUI: 'api-keys',
        cta: 'Add API Key',
        link: '/settings/api-keys'
    },
    {
        id: 2,
        title: 'View Your Dashboard',
        subtitle: 'Step 2',
        icon: LayoutDashboard,
        description: 'Get a real-time view of all AI usage across your organization. Track costs, tokens, and trends in one unified dashboard.',
        details: [
            'Live cost tracking updated every minute',
            'Usage breakdown by model, user, and department',
            'Historical trends with daily/weekly/monthly views',
            'Customizable widgets and date ranges'
        ],
        mockUI: 'dashboard',
        cta: 'Open Dashboard',
        link: '/dashboard'
    },
    {
        id: 3,
        title: 'Set Up Your Team',
        subtitle: 'Step 3',
        icon: Users,
        description: 'Invite team members, organize them into departments, and assign individual or group budgets with role-based permissions.',
        details: [
            'Invite via email with customizable roles',
            'Create departments (Engineering, Product, etc.)',
            'Set per-user or per-department spending limits',
            'Admin, Manager, and User permission levels'
        ],
        mockUI: 'team',
        cta: 'Invite Team',
        link: '/organization/members'
    },
    {
        id: 4,
        title: 'Configure Alerts',
        subtitle: 'Step 4',
        icon: Bell,
        description: 'Set budget thresholds and get notified before you overspend. Our anomaly detection catches unusual patterns automatically.',
        details: [
            'Budget alerts at 50%, 80%, 100% thresholds',
            'AI-powered anomaly detection for spikes',
            'Slack, email, and webhook notifications',
            'Daily and weekly summary digests'
        ],
        mockUI: 'alerts',
        cta: 'Set Alerts',
        link: '/alerts'
    },
    {
        id: 5,
        title: 'Try AIOptimise',
        subtitle: 'Step 5',
        icon: MessageSquare,
        description: 'Use our built-in AI chat that automatically selects the most cost-effective model for each request without sacrificing quality.',
        details: [
            'Smart model routing based on prompt complexity',
            'Automatic fallback if a provider is down',
            'Full conversation history and search',
            'Cost tracking per conversation'
        ],
        mockUI: 'aioptimise',
        cta: 'Start Chat',
        link: '/aioptimise'
    },
    {
        id: 6,
        title: 'Generate Reports',
        subtitle: 'Step 6',
        icon: BarChart3,
        description: 'Export detailed reports for finance, leadership, or compliance. Schedule automated reports or generate on-demand.',
        details: [
            'PDF and CSV export options',
            'Custom date ranges and filters',
            'Scheduled weekly/monthly reports',
            'Cost allocation by department or project'
        ],
        mockUI: 'reports',
        cta: 'View Reports',
        link: '/reports'
    }
]

// Compact Mock UI components
const MockAPIKeys = () => (
    <div className="bg-gray-900/80 rounded-xl border border-gray-800 p-4 h-full">
        <div className="flex justify-between items-center mb-3">
            <span className="text-xs text-gray-400">Your API Keys</span>
            <span className="text-xs bg-violet-500/20 text-violet-400 px-2 py-0.5 rounded">3 Active</span>
        </div>
        <div className="space-y-2">
            {['OpenAI', 'Anthropic', 'Google'].map((p) => (
                <div key={p} className="flex items-center justify-between p-2 bg-black/40 rounded-lg text-xs">
                    <span className="text-white">{p}</span>
                    <span className="text-green-400 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-400 rounded-full"></span>Active</span>
                </div>
            ))}
        </div>
    </div>
)

const MockDashboard = () => (
    <div className="bg-gray-900/80 rounded-xl border border-gray-800 p-4 h-full">
        <div className="grid grid-cols-3 gap-2 mb-3">
            <div className="bg-black/40 p-2 rounded-lg text-center">
                <div className="text-lg font-bold text-white">$127</div>
                <div className="text-[10px] text-gray-500">Today</div>
            </div>
            <div className="bg-black/40 p-2 rounded-lg text-center">
                <div className="text-lg font-bold text-white">2.4M</div>
                <div className="text-[10px] text-gray-500">Tokens</div>
            </div>
            <div className="bg-black/40 p-2 rounded-lg text-center">
                <div className="text-lg font-bold text-white">12</div>
                <div className="text-[10px] text-gray-500">Users</div>
            </div>
        </div>
        <div className="h-16 bg-black/40 rounded-lg flex items-end px-2 pb-1 gap-0.5">
            {[40, 65, 45, 80, 55, 70, 60, 75, 50, 85].map((h, i) => (
                <div key={i} className="flex-1 bg-violet-500 rounded-t" style={{ height: `${h}%` }} />
            ))}
        </div>
    </div>
)

const MockTeam = () => (
    <div className="bg-gray-900/80 rounded-xl border border-gray-800 p-4 h-full">
        <div className="flex justify-between items-center mb-3">
            <span className="text-xs text-gray-400">Team (8)</span>
        </div>
        <div className="space-y-2">
            {[{ n: 'Sarah C.', r: 'Admin', s: '$450' }, { n: 'Mike R.', r: 'Manager', s: '$280' }, { n: 'Emily W.', r: 'User', s: '$125' }].map((u) => (
                <div key={u.n} className="flex items-center justify-between p-2 bg-black/40 rounded-lg text-xs">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-violet-500 rounded-full flex items-center justify-center text-[10px] text-white font-bold">{u.n.split(' ').map(x => x[0]).join('')}</div>
                        <div><div className="text-white">{u.n}</div><div className="text-gray-500 text-[10px]">{u.r}</div></div>
                    </div>
                    <span className="text-gray-400">{u.s}</span>
                </div>
            ))}
        </div>
    </div>
)

const MockAlerts = () => (
    <div className="bg-gray-900/80 rounded-xl border border-gray-800 p-4 h-full">
        <div className="flex justify-between items-center mb-3">
            <span className="text-xs text-gray-400">Active Alerts</span>
        </div>
        <div className="space-y-2">
            {[{ n: 'Monthly Budget', p: 45, s: 'ok' }, { n: 'Daily Limit', p: 78, s: 'warn' }].map((a) => (
                <div key={a.n} className="p-2 bg-black/40 rounded-lg">
                    <div className="flex justify-between items-center text-xs mb-1">
                        <span className="text-white">{a.n}</span>
                        <span className={a.s === 'ok' ? 'text-green-400' : 'text-amber-400'}>{a.p}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${a.s === 'ok' ? 'bg-green-500' : 'bg-amber-500'}`} style={{ width: `${a.p}%` }} />
                    </div>
                </div>
            ))}
        </div>
    </div>
)

const MockAIOptimise = () => (
    <div className="bg-gray-900/80 rounded-xl border border-gray-800 p-4 h-full">
        <div className="space-y-2 mb-3">
            <div className="flex gap-2">
                <div className="w-6 h-6 bg-violet-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-3 h-3 text-violet-400" />
                </div>
                <div className="bg-black/40 rounded-lg px-2 py-1.5 text-[11px] text-gray-300">Summarize this doc?</div>
            </div>
            <div className="flex gap-2 justify-end">
                <div className="bg-violet-500/20 rounded-lg px-2 py-1.5 text-[11px] text-white max-w-[70%]">
                    Using GPT-4o Mini. <span className="text-violet-400">Saved $0.45</span>
                </div>
            </div>
        </div>
        <div className="flex gap-2 p-2 bg-black/40 rounded-lg">
            <input type="text" placeholder="Ask..." className="flex-1 bg-transparent text-white text-xs outline-none" readOnly />
            <div className="w-6 h-6 bg-violet-500 rounded flex items-center justify-center">
                <ArrowRight className="w-3 h-3 text-white" />
            </div>
        </div>
    </div>
)

const MockReports = () => (
    <div className="bg-gray-900/80 rounded-xl border border-gray-800 p-4 h-full">
        <div className="flex justify-between items-center mb-3">
            <span className="text-xs text-gray-400">Recent</span>
        </div>
        <div className="space-y-2">
            {[{ n: 'Dec Summary', t: 'PDF' }, { n: 'Team Usage', t: 'CSV' }].map((r) => (
                <div key={r.n} className="flex items-center justify-between p-2 bg-black/40 rounded-lg text-xs">
                    <div className="flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-violet-400" />
                        <span className="text-white">{r.n}</span>
                    </div>
                    <span className="text-gray-500 text-[10px]">{r.t}</span>
                </div>
            ))}
        </div>
    </div>
)

const getMockUI = (type: string) => {
    switch (type) {
        case 'api-keys': return <MockAPIKeys />
        case 'dashboard': return <MockDashboard />
        case 'team': return <MockTeam />
        case 'alerts': return <MockAlerts />
        case 'aioptimise': return <MockAIOptimise />
        case 'reports': return <MockReports />
        default: return null
    }
}

export default function UserJourneyPage() {
    const [currentStep, setCurrentStep] = useState(0)
    const step = JOURNEY_STEPS[currentStep]

    const goNext = () => setCurrentStep((prev) => Math.min(prev + 1, JOURNEY_STEPS.length - 1))
    const goPrev = () => setCurrentStep((prev) => Math.max(prev - 1, 0))

    return (
        <div className="h-screen bg-black text-white overflow-hidden flex flex-col">
            {/* Header */}
            <header className="flex-shrink-0 px-6 py-4 flex justify-between items-center border-b border-gray-800">
                <Link href="/">
                    <Logo size="sm" variant="white" />
                </Link>
                <div className="flex gap-3">
                    <Link href="/auth/signin" className="text-sm text-gray-400 hover:text-white transition-colors">Sign In</Link>
                    <Link href="/auth/signup" className="px-4 py-1.5 bg-violet-500 text-white text-sm font-medium rounded-lg hover:bg-violet-600 transition-colors">Get Started</Link>
                </div>
            </header>

            {/* Main Content - Single Fold */}
            <main className="flex-1 flex flex-col min-h-0 px-6 py-6">
                {/* Title + Progress Row */}
                <div className="flex-shrink-0 flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-bold">Your Journey with AICostGuardian</h1>
                        <p className="text-sm text-gray-400">From chaos to control in 6 steps</p>
                    </div>
                    {/* Step Tabs */}
                    <div className="flex gap-1">
                        {JOURNEY_STEPS.map((s, i) => (
                            <button
                                key={s.id}
                                onClick={() => setCurrentStep(i)}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${i === currentStep
                                        ? 'bg-violet-500 text-white'
                                        : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                                    }`}
                            >
                                <s.icon className="w-3.5 h-3.5" />
                                <span className="hidden lg:inline">{s.title}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Step Content */}
                <div className="flex-1 min-h-0">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={step.id}
                            initial={{ opacity: 0, x: 30 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -30 }}
                            transition={{ duration: 0.2 }}
                            className="h-full grid lg:grid-cols-2 gap-8"
                        >
                            {/* Left: Info */}
                            <div className="flex flex-col justify-center">
                                <div className="mb-6">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/20 border border-violet-500/30 text-violet-400 text-sm mb-4">
                                        <step.icon className="w-4 h-4" />
                                        {step.subtitle} of 6
                                    </div>
                                    <h2 className="text-3xl lg:text-4xl font-bold mb-3">{step.title}</h2>
                                    <p className="text-gray-400 text-base lg:text-lg">{step.description}</p>
                                </div>

                                <ul className="space-y-2 mb-6">
                                    {step.details.map((detail, i) => (
                                        <motion.li
                                            key={i}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.1 + i * 0.05 }}
                                            className="flex items-start gap-2 text-sm"
                                        >
                                            <CheckCircle className="w-4 h-4 text-violet-400 flex-shrink-0 mt-0.5" />
                                            <span className="text-gray-300">{detail}</span>
                                        </motion.li>
                                    ))}
                                </ul>

                                <div className="flex items-center gap-4">
                                    <Link href={step.link}>
                                        <button className="px-6 py-3 bg-violet-500 text-white font-semibold rounded-lg hover:bg-violet-600 transition-colors flex items-center gap-2">
                                            {step.cta} <ArrowRight className="w-4 h-4" />
                                        </button>
                                    </Link>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={goPrev}
                                            disabled={currentStep === 0}
                                            className="p-2 bg-gray-800 text-white rounded-lg disabled:opacity-30 hover:bg-gray-700 transition-colors"
                                        >
                                            <ArrowLeft className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={goNext}
                                            disabled={currentStep === JOURNEY_STEPS.length - 1}
                                            className="p-2 bg-gray-800 text-white rounded-lg disabled:opacity-30 hover:bg-gray-700 transition-colors"
                                        >
                                            <ArrowRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Right: Mock UI */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.1 }}
                                className="flex items-center justify-center"
                            >
                                <div className="w-full max-w-md">
                                    {getMockUI(step.mockUI)}
                                </div>
                            </motion.div>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </main>
        </div>
    )
}
