'use client'

import React from 'react'
import { motion } from 'framer-motion'
import {
    AlertTriangle,
    CheckCircle2,
    XCircle,
    ExternalLink,
    HelpCircle,
    Server,
    Shield,
    Globe,
    Lock,
    Zap,
    Info,
    ArrowRight
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'

interface ProviderInfo {
    id: string
    name: string
    capability: 'full' | 'partial' | 'none'
    apiType: string
    limitations: string[]
    workaround: string
    docsUrl: string
    billingUrl: string
}

const PROVIDERS: ProviderInfo[] = [
    {
        id: 'openai',
        name: 'OpenAI',
        capability: 'full',
        apiType: 'Costs API (Organization Level)',
        limitations: [
            'Requires an API key with specific "api.usage.read" permissions',
            'Data is typically delayed by 24 hours (daily batches)',
            'Legacy "Usage API" was deprecated in late 2024'
        ],
        workaround: 'AI Cost Guardian syncs this data automatically if your key has the correct permissions.',
        docsUrl: 'https://platform.openai.com/docs/api-reference/organization/costs',
        billingUrl: 'https://platform.openai.com/usage'
    },
    {
        id: 'anthropic',
        name: 'Anthropic (Claude)',
        capability: 'partial',
        apiType: 'Admin API',
        limitations: [
            'Standard API keys cannot read usage data',
            'Requires a special "Workspace Admin" API key',
            'Admin capability is not available to all team members'
        ],
        workaround: 'Use an Admin Key for the sync service, or rely on our local token counting.',
        docsUrl: 'https://docs.anthropic.com/en/api/admin-api/usage-and-cost',
        billingUrl: 'https://console.anthropic.com/settings/plans'
    },
    {
        id: 'gemini',
        name: 'Google Gemini',
        capability: 'none',
        apiType: 'No Usage API',
        limitations: [
            'API Key access does not grant read permissions for cost data',
            'Telemetry is stored in Google Cloud Observability Suite',
            'No simple "GET /usage" endpoint for standard API keys'
        ],
        workaround: 'We estimate cost based on your request tokens. For exact billing, check Google Cloud Console.',
        docsUrl: 'https://cloud.google.com/vertex-ai/docs/generative-ai/pricing',
        billingUrl: 'https://console.cloud.google.com/billing'
    },
    {
        id: 'xai',
        name: 'xAI (Grok)',
        capability: 'none',
        apiType: 'No Usage API',
        limitations: [
            'Currently no public endpoint to fetch historical usage or cost',
            'API is still in beta/early access phase',
            'Usage Explorer tool available in console, but not via API'
        ],
        workaround: 'We estimate cost based on tracked tokens. Check "Usage Explorer" in xAI Console for verification.',
        docsUrl: 'https://docs.x.ai/docs/overview',
        billingUrl: 'https://console.x.ai/'
    },
    {
        id: 'perplexity',
        name: 'Perplexity',
        capability: 'none',
        apiType: 'No Usage API',
        limitations: [
            'Uses a pre-paid credit system',
            'No API endpoint to check remaining credit balance',
            'Enterprise "Insights" dashboard exists for admins (50+ seats)'
        ],
        workaround: 'We track tokens outgoing from this platform. Check Settings > API for actual credit balance.',
        docsUrl: 'https://docs.perplexity.ai/docs/pricing',
        billingUrl: 'https://www.perplexity.ai/settings/api'
    },
    {
        id: 'mistral',
        name: 'Mistral AI',
        capability: 'none',
        apiType: 'No Usage API',
        limitations: [
            'Quota endpoint was deprecated',
            'Current API focuses solely on inference',
            'Billing is managed via "La Plateforme" dashboard only'
        ],
        workaround: 'Est. cost based on price list. Note: Azure/AWS Bedrock deployments can use CloudWatch/Azure Monitor.',
        docsUrl: 'https://docs.mistral.ai/platform/pricing/',
        billingUrl: 'https://console.mistral.ai/billing'
    }
]

export function LimitationsClient() {
    return (
        <div className="min-h-screen bg-black relative overflow-hidden text-gray-200">
            {/* Animated Background */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/20 via-black to-purple-950/20" />
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 90, 0],
                    }}
                    transition={{
                        duration: 20,
                        repeat: Infinity,
                        ease: "linear"
                    }}
                    className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[100px]"
                />
                <motion.div
                    animate={{
                        scale: [1.2, 1, 1.2],
                        rotate: [180, 90, 180],
                    }}
                    transition={{
                        duration: 25,
                        repeat: Infinity,
                        ease: "linear"
                    }}
                    className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-purple-600/5 rounded-full blur-[100px]"
                />
            </div>

            <div className="relative z-10 container max-w-6xl py-12 px-6">
                <div className="text-center mb-12 space-y-4">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent mb-4">
                            API Capabilities & Limitations
                        </h1>
                        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                            A transparent breakdown of data availability across different AI providers.
                            Understanding what we can and cannot sync automatically.
                        </p>
                    </motion.div>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mb-12"
                >
                    <div className="bg-gradient-to-r from-blue-900/20 to-indigo-900/20 border border-blue-500/30 rounded-2xl p-6 backdrop-blur-md">
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-blue-500/20 rounded-xl">
                                <Info className="h-6 w-6 text-blue-400" />
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-white mb-2">Why isn't all data automatic?</h3>
                                <p className="text-blue-200/80 leading-relaxed text-sm md:text-base">
                                    Most AI providers treat <strong className="text-white">Usage/Billing</strong> and <strong className="text-white">Inference</strong> (generating text) as separate systems.
                                    While standard API keys allow you to generate text, they often do not grant permission to read financial data.
                                    AI Cost Guardian bridges this gap by tracking your usage locally, but we rely on providers to expose official cost APIs for perfect sync.
                                </p>
                            </div>
                        </div>
                    </div>
                </motion.div>

                <div className="grid gap-6">
                    {PROVIDERS.map((provider, index) => (
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 + index * 0.1 }}
                            key={provider.id}
                        >
                            <div className="group relative">
                                <div className={`absolute inset-0 bg-gradient-to-r ${provider.capability === 'full' ? 'from-green-500/10 to-emerald-500/5' :
                                        provider.capability === 'partial' ? 'from-yellow-500/10 to-amber-500/5' :
                                            'from-red-500/10 to-rose-500/5'
                                    } rounded-2xl blur-sm transition-all duration-500 group-hover:opacity-100 opacity-50`} />

                                <div className="relative bg-gray-900/60 backdrop-blur-xl border border-gray-800 hover:border-gray-700 rounded-2xl overflow-hidden transition-all duration-300">
                                    <div className="absolute top-0 left-0 w-1 h-full" style={{
                                        backgroundColor:
                                            provider.capability === 'full' ? '#22c55e' :
                                                provider.capability === 'partial' ? '#eab308' :
                                                    '#ef4444'
                                    }} />

                                    <div className="p-6 md:p-8">
                                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8">
                                            <div className="space-y-4">
                                                <div className="flex items-center gap-4">
                                                    <h2 className="text-2xl font-bold text-white">{provider.name}</h2>
                                                    {provider.capability === 'full' && (
                                                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-400 border border-green-500/30">
                                                            Full Sync Available
                                                        </span>
                                                    )}
                                                    {provider.capability === 'partial' && (
                                                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
                                                            Partial / Restricted
                                                        </span>
                                                    )}
                                                    {provider.capability === 'none' && (
                                                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-500/20 text-red-400 border border-red-500/30">
                                                            No Usage API
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2 text-gray-400 text-sm">
                                                    <Server className="w-4 h-4" />
                                                    <span className="font-medium text-gray-300">API Type:</span>
                                                    {provider.apiType}
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="border-gray-700 text-gray-300 hover:text-white hover:bg-gray-800 hover:border-gray-600 bg-transparent"
                                                    onClick={() => window.open(provider.docsUrl, '_blank')}
                                                >
                                                    <Globe className="w-4 h-4 mr-2" />
                                                    API Docs
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="border-gray-700 text-gray-300 hover:text-white hover:bg-gray-800 hover:border-gray-600 bg-transparent"
                                                    onClick={() => window.open(provider.billingUrl, '_blank')}
                                                >
                                                    <ExternalLink className="w-4 h-4 mr-2" />
                                                    Billing Dashboard
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="grid md:grid-cols-2 gap-8">
                                            <div className="space-y-4">
                                                <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-2">
                                                    <AlertTriangle className="w-4 h-4" />
                                                    Limitations
                                                </h4>
                                                <ul className="space-y-3">
                                                    {provider.limitations.map((limit, i) => (
                                                        <li key={i} className="text-gray-300 text-sm flex items-start gap-3">
                                                            <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-gray-600 shrink-0" />
                                                            {limit}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>

                                            <div className="bg-gray-800/30 rounded-xl p-5 border border-gray-700/50">
                                                <h4 className="text-sm font-semibold uppercase tracking-wider text-indigo-400 flex items-center gap-2 mb-3">
                                                    <Shield className="w-4 h-4" />
                                                    Our Solution
                                                </h4>
                                                <p className="text-sm text-gray-300 leading-relaxed mb-4">
                                                    {provider.workaround}
                                                </p>
                                                <div className="flex items-center gap-2 text-xs font-medium text-gray-400 bg-gray-900/50 p-2 rounded-lg inline-flex">
                                                    {provider.capability === 'full' ? (
                                                        <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                                                    ) : (
                                                        <Lock className="w-3.5 h-3.5 text-amber-500" />
                                                    )}
                                                    {provider.capability === 'full'
                                                        ? 'Data verified against official records'
                                                        : 'Data estimated via token tracking'}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                <div className="mt-12 text-center">
                    <p className="text-sm text-gray-500">
                        Last updated: January 2026 • We continuously monitor provider APIs for new capabilities.
                    </p>
                </div>
            </div>
        </div>
    )
}
