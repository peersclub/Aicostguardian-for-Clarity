'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Book, Code2, Rocket, Users, ChevronRight,
  Search, FileText, MessageCircle, ArrowRight, Key,
  BarChart3, Bell, Building2, Zap, Download,
  Terminal, Copy, Check, ExternalLink
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { getAIProviderLogoWithFallback, getProviderInfo } from '@/components/ui/ai-logos'

const quickStartSteps = [
  {
    step: 1,
    title: 'Create an Account',
    description: 'Sign up with Google, GitHub, or email. Your organization is created automatically.',
    code: null,
    action: { label: 'Sign Up', href: '/auth/signup' }
  },
  {
    step: 2,
    title: 'Add Your API Keys',
    description: 'Connect your AI providers by adding their API keys to our secure vault.',
    code: null,
    action: { label: 'Add API Key', href: '/settings/api-keys' }
  },
  {
    step: 3,
    title: 'Start Making API Calls',
    description: 'Use our proxy endpoint to route your AI calls through AICostGuardian for tracking.',
    code: `// Replace your direct API call
const response = await fetch('https://api.aicostguardian.com/v1/proxy', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_ACG_API_KEY',
    'X-Provider': 'openai'
  },
  body: JSON.stringify({
    model: 'gpt-4',
    messages: [{ role: 'user', content: 'Hello!' }]
  })
});`,
    action: null
  },
  {
    step: 4,
    title: 'View Your Dashboard',
    description: 'See real-time usage, costs, and analytics on your personalized dashboard.',
    code: null,
    action: { label: 'Open Dashboard', href: '/dashboard' }
  }
]

const features = [
  {
    icon: BarChart3,
    title: 'Dashboard & Analytics',
    description: 'Real-time cost tracking, usage analytics, and trend visualization.',
    href: '/dashboard',
    details: ['Cost breakdown by provider, model, and user', 'Usage trends over time', 'CO2 emissions tracking', 'Budget vs actual comparisons']
  },
  {
    icon: Key,
    title: 'API Key Management',
    description: 'Securely store and manage keys for OpenAI, Anthropic, Google, and 20+ providers.',
    href: '/settings/api-keys',
    details: ['AES-256 encryption at rest', 'Automatic key rotation support', 'Per-key usage limits', 'Test mode for development']
  },
  {
    icon: Bell,
    title: 'Alerts & Notifications',
    description: 'Set up budget alerts, anomaly detection, and custom notification rules.',
    href: '/alerts',
    details: ['Cost threshold alerts', 'Anomaly detection', 'Email, Slack, and webhook notifications', 'Escalation policies']
  },
  {
    icon: Users,
    title: 'Team Management',
    description: 'Invite team members, assign roles, and manage permissions.',
    href: '/organization/members',
    details: ['Role-based access control', 'Department-level budgets', 'Activity audit logs', 'SSO integration (coming soon)']
  },
  {
    icon: Download,
    title: 'Reports & Exports',
    description: 'Generate usage reports and export data in CSV, XLSX, or PDF format.',
    href: '/reports',
    details: ['Custom date ranges', 'Scheduled reports', 'Multiple export formats', 'Department filtering']
  },
  {
    icon: Zap,
    title: 'AIOptimise Chat',
    description: 'AI-powered assistant to help optimize your usage and reduce costs.',
    href: '/aioptimise',
    details: ['Multi-provider chat', 'Cost-aware model selection', 'Prompt optimization tips', 'Usage recommendations']
  },
]

// Use centralized provider IDs
const providers = [
  { id: 'openai', name: 'OpenAI', status: 'Supported' },
  { id: 'claude', name: 'Anthropic Claude', status: 'Supported' },
  { id: 'gemini', name: 'Google Gemini', status: 'Supported' },
  { id: 'mistral', name: 'Mistral AI', status: 'Supported' },
  { id: 'cohere', name: 'Cohere', status: 'Supported' },
  { id: 'grok', name: 'X.AI Grok', status: 'Supported' },
  { id: 'meta', name: 'Meta Llama', status: 'Supported' },
  { id: 'perplexity', name: 'Perplexity', status: 'Coming Soon' },
]

const apiEndpoints = [
  { method: 'GET', path: '/api/usage', description: 'Get usage statistics' },
  { method: 'POST', path: '/api/reports', description: 'Generate a report' },
  { method: 'GET', path: '/api/alerts/rules', description: 'List alert rules' },
  { method: 'POST', path: '/api/alerts/rules', description: 'Create alert rule' },
  { method: 'GET', path: '/api/organization/members', description: 'List team members' },
  { method: 'POST', path: '/api/organization/members/invite', description: 'Invite member' },
]

export default function DocsPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [copiedCode, setCopiedCode] = useState<number | null>(null)

  const copyCode = (code: string, stepIndex: number) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(stepIndex)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-violet-950 to-gray-900">
      {/* Hero */}
      <section className="relative text-white py-16 overflow-hidden">
        {/* Background blur elements */}
        <div className="absolute top-10 right-20 w-80 h-80 bg-violet-500/30 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-10 w-64 h-64 bg-purple-500/20 rounded-full blur-[100px]" />

        <div className="relative container mx-auto px-4 max-w-7xl">
          <div className="text-center">
            <Badge variant="outline" className="mb-6 bg-white/10 text-white border-white/20 backdrop-blur-sm">
              <Book className="w-4 h-4 mr-2" />
              Documentation
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Everything you need to know
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-8">
              Comprehensive guides, tutorials, and API references to help you get the most out of AICostGuardian.
            </p>
            <div className="max-w-md mx-auto relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search documentation..."
                className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-gray-400 backdrop-blur-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Quick Start Guide */}
      <section className="container mx-auto px-4 max-w-7xl py-16">
        <div className="mb-12">
          <Badge className="mb-4 bg-violet-500/20 text-violet-300 border-violet-500/30">Getting Started</Badge>
          <h2 className="text-3xl font-bold text-white mb-4">Quick Start Guide</h2>
          <p className="text-gray-400 text-lg">Get up and running with AICostGuardian in under 5 minutes.</p>
        </div>

        <div className="space-y-6">
          {quickStartSteps.map((step, index) => (
            <div
              key={index}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-10 h-10 rounded-full bg-violet-500 text-white flex items-center justify-center font-bold">
                  {step.step}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">{step.title}</h3>
                  <p className="text-gray-400 text-sm">{step.description}</p>
                </div>
              </div>
              {step.code && (
                <div className="relative mt-4">
                  <pre className="bg-black/50 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm backdrop-blur-sm border border-white/10">
                    <code>{step.code}</code>
                  </pre>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-2 right-2 text-gray-400 hover:text-white"
                    onClick={() => copyCode(step.code!, index)}
                  >
                    {copiedCode === index ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              )}
              {step.action && (
                <Button asChild className="mt-4 bg-violet-500 hover:bg-violet-600">
                  <Link href={step.action.href}>
                    {step.action.label} <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Features Documentation */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="mb-12">
            <Badge className="mb-4 bg-violet-500/20 text-violet-300 border-violet-500/30">Features</Badge>
            <h2 className="text-3xl font-bold text-white mb-4">Feature Documentation</h2>
            <p className="text-gray-400 text-lg">Learn how to use each feature of AICostGuardian.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/10 hover:border-violet-500/30 transition-all"
              >
                <div className="w-10 h-10 bg-violet-500/20 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-5 h-5 text-violet-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-sm mb-4">{feature.description}</p>
                <ul className="space-y-2 text-sm text-gray-500 mb-4">
                  {feature.details.map((detail, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <ChevronRight className="w-3 h-3 mt-1 text-violet-400" />
                      {detail}
                    </li>
                  ))}
                </ul>
                <Button variant="outline" size="sm" asChild className="border-white/20 text-gray-300 hover:bg-white/10">
                  <Link href={feature.href}>
                    Open Feature <ExternalLink className="w-3 h-3 ml-2" />
                  </Link>
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* API Reference */}
      <section className="container mx-auto px-4 max-w-7xl py-16">
        <div className="mb-12">
          <Badge className="mb-4 bg-violet-500/20 text-violet-300 border-violet-500/30">API</Badge>
          <h2 className="text-3xl font-bold text-white mb-4">API Reference</h2>
          <p className="text-gray-400 text-lg">Programmatic access to AICostGuardian data and functionality.</p>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Terminal className="w-5 h-5 text-violet-400" />
            <h3 className="text-lg font-semibold text-white">REST API Endpoints</h3>
          </div>
          <p className="text-gray-400 text-sm mb-6">All endpoints require authentication via Bearer token.</p>
          <div className="space-y-3">
            {apiEndpoints.map((endpoint, index) => (
              <div key={index} className="flex items-center gap-4 p-3 bg-white/5 rounded-lg backdrop-blur-sm">
                <Badge variant={endpoint.method === 'GET' ? 'secondary' : 'default'} className="w-16 justify-center">
                  {endpoint.method}
                </Badge>
                <code className="text-sm font-mono text-gray-300 flex-1">{endpoint.path}</code>
                <span className="text-sm text-gray-500 hidden sm:block">{endpoint.description}</span>
              </div>
            ))}
          </div>
          <div className="mt-6">
            <Button asChild className="bg-violet-500 hover:bg-violet-600">
              <Link href="/tech">
                View Tech Stack <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Provider Integrations */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="mb-12">
            <Badge className="mb-4 bg-violet-500/20 text-violet-300 border-violet-500/30">Integrations</Badge>
            <h2 className="text-3xl font-bold text-white mb-4">Provider Integrations</h2>
            <p className="text-gray-400 text-lg">Connect your favorite AI providers to start tracking.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {providers.map((provider, index) => {
              const providerInfo = getProviderInfo(provider.id)
              return (
                <div
                  key={index}
                  className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 text-center hover:bg-white/10 hover:border-violet-500/30 transition-all group"
                >
                  <div className="w-16 h-16 mx-auto mb-4 rounded-xl flex items-center justify-center bg-white/10 group-hover:scale-110 transition-transform">
                    {getAIProviderLogoWithFallback(provider.id, 'w-10 h-10', true)}
                  </div>
                  <h3 className="font-semibold text-white mb-2">{provider.name}</h3>
                  <Badge
                    variant={provider.status === 'Supported' ? 'default' : 'secondary'}
                    className={provider.status === 'Supported' ? 'bg-green-500/20 text-green-400 border-green-500/30' : ''}
                  >
                    {provider.status}
                  </Badge>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Help Section */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="bg-gradient-to-r from-violet-500/20 to-purple-500/20 backdrop-blur-xl border border-white/10 rounded-2xl p-8 text-center">
            <Users className="w-12 h-12 text-violet-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-4">Still need help?</h2>
            <p className="text-gray-300 mb-8">
              Our support team is here to help you with any questions or issues.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild className="bg-white text-violet-600 hover:bg-gray-100">
                <Link href="/sales">Contact Support</Link>
              </Button>
              <Button variant="outline" asChild className="border-white/20 text-white hover:bg-white/10">
                <Link href="/about">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  About Us
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}