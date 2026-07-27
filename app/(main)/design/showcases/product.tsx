'use client'

import React, { useState } from 'react'
import { getAIProviderLogo } from '@/components/ui/ai-logos'
import { Co2Widget } from '@/components/co2/Co2Widget'
import { GlobalProgressBar } from '@/components/ui/GlobalProgressBar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Sparkles,
  Leaf,
  Activity,
  TrendingUp,
  Loader2,
  RefreshCw,
  CheckCircle2
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Main Product Components Showcase
export function ProductShowcase() {
  return (
    <div className="space-y-16">
      <AILogosShowcase />
      <Co2ComponentsShowcase />
      <GlobalUIShowcase />
      <DashboardComponentsShowcase />
    </div>
  )
}

// AI Provider Logos Showcase
function AILogosShowcase() {
  const providers = [
    { id: 'openai', name: 'OpenAI' },
    { id: 'claude', name: 'Anthropic' },
    { id: 'gemini', name: 'Google Gemini' },
    { id: 'grok', name: 'Grok (xAI)' },
    { id: 'perplexity', name: 'Perplexity' },
    { id: 'cohere', name: 'Cohere' },
    { id: 'mistral', name: 'Mistral' },
    { id: 'meta', name: 'Meta Llama' },
  ]

  return (
    <section>
      <div className="mb-6">
        <h3 className="text-2xl font-semibold mb-2 text-foreground">
          AI Provider Logos
        </h3>
        <p className="text-sm text-muted-foreground">
          Brand logos for supported AI providers using @lobehub/icons
        </p>
      </div>

      <div className="space-y-8">
        {/* All Providers Grid */}
        <div>
          <h4 className="text-lg font-medium mb-4 text-foreground">
            All Supported Providers
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-6 p-6 rounded-lg border border-border bg-card">
            {providers.map((provider) => (
              <div key={provider.id} className="flex flex-col items-center gap-3">
                <div className="p-3 rounded-xl bg-muted">
                  {getAIProviderLogo(provider.id, 'w-8 h-8')}
                </div>
                <span className="text-xs text-center text-muted-foreground">
                  {provider.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Usage in Cards */}
        <div>
          <h4 className="text-lg font-medium mb-4 text-foreground">
            Real-World Usage Examples
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Provider Card Example */}
            <div className="p-4 rounded-lg border border-border bg-card">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  {getAIProviderLogo('openai', 'w-8 h-8')}
                  <div>
                    <div className="font-medium text-foreground">
                      OpenAI GPT-4
                    </div>
                    <div className="text-sm text-muted-foreground">
                      $0.03 / 1K tokens
                    </div>
                  </div>
                </div>
                <Badge variant="default">Active</Badge>
              </div>
              <div className="text-sm text-muted-foreground">
                Most capable model, best for complex tasks
              </div>
            </div>

            <div className="p-4 rounded-lg border border-border bg-card">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  {getAIProviderLogo('claude', 'w-8 h-8')}
                  <div>
                    <div className="font-medium text-foreground">
                      Claude Sonnet 3.5
                    </div>
                    <div className="text-sm text-muted-foreground">
                      $0.015 / 1K tokens
                    </div>
                  </div>
                </div>
                <Badge variant="outline">Beta</Badge>
              </div>
              <div className="text-sm text-muted-foreground">
                Balanced performance and cost efficiency
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// CO2 Components Showcase
function Co2ComponentsShowcase() {
  return (
    <section>
      <div className="mb-6">
        <h3 className="text-2xl font-semibold mb-2 text-foreground">
          Environmental Impact Components
        </h3>
        <p className="text-sm text-muted-foreground">
          CO2 tracking widgets and environmental metrics display
        </p>
      </div>

      <div className="space-y-8">
        {/* CO2 Widget */}
        <div>
          <h4 className="text-lg font-medium mb-4 text-foreground">
            CO2 Widget
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Co2Widget
              level="user"
              entityId="demo-user"
              period="monthly"
            />
            <div className="p-6 rounded-lg border border-border bg-muted/30">
              <div className="flex items-center gap-3 mb-4">
                <Leaf className="w-6 h-6 text-green-600" />
                <h5 className="font-semibold text-foreground">Features</h5>
              </div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Real-time CO2 emissions tracking</li>
                <li>• Environmental impact visualization</li>
                <li>• Tree equivalent calculations</li>
                <li>• Monthly/yearly comparisons</li>
                <li>• User/organization/department levels</li>
              </ul>
            </div>
          </div>
        </div>

        {/* CO2 Badge Example */}
        <div>
          <h4 className="text-lg font-medium mb-4 text-foreground">
            CO2 Indicators
          </h4>
          <div className="flex flex-wrap gap-4 p-6 rounded-lg border border-border bg-card">
            <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">
              <Leaf className="w-3 h-3 mr-1" />
              Low Impact
            </Badge>
            <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">
              <Leaf className="w-3 h-3 mr-1" />
              Medium Impact
            </Badge>
            <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/20">
              <Leaf className="w-3 h-3 mr-1" />
              High Impact
            </Badge>
          </div>
        </div>
      </div>
    </section>
  )
}

// Global UI Components
function GlobalUIShowcase() {
  const [loading, setLoading] = useState(false)

  return (
    <section>
      <div className="mb-6">
        <h3 className="text-2xl font-semibold mb-2 text-foreground">
          Global UI Components
        </h3>
        <p className="text-sm text-muted-foreground">
          App-wide UI elements and indicators
        </p>
      </div>

      <div className="space-y-8">
        {/* Global Progress Bar */}
        <div>
          <h4 className="text-lg font-medium mb-4 text-foreground">
            Global Progress Bar
          </h4>
          <div className="space-y-4">
            <div className="p-6 rounded-lg border border-border bg-card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-foreground">Demo</span>
                <Button
                  size="sm"
                  onClick={() => {
                    setLoading(true)
                    setTimeout(() => setLoading(false), 2000)
                  }}
                >
                  <RefreshCw className={cn("w-4 h-4 mr-2", loading && "animate-spin")} />
                  Trigger Loading
                </Button>
              </div>
              <GlobalProgressBar isLoading={loading} />
              <p className="text-sm text-muted-foreground mt-4">
                Top-of-page loading indicator that appears during data fetches and navigation
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// Dashboard-Specific Components
function DashboardComponentsShowcase() {
  return (
    <section>
      <div className="mb-6">
        <h3 className="text-2xl font-semibold mb-2 text-foreground">
          Dashboard Components
        </h3>
        <p className="text-sm text-muted-foreground">
          Product-specific dashboard widgets and cards
        </p>
      </div>

      <div className="space-y-8">
        {/* KPI Cards */}
        <div>
          <h4 className="text-lg font-medium mb-4 text-foreground">
            Executive KPI Cards
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Total Spend Card */}
            <div className="bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-900/50 dark:to-emerald-800/50 backdrop-blur-xl rounded-2xl border border-green-200 dark:border-green-500/30 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-green-200/50 dark:bg-green-500/20 rounded-lg">
                  <Activity className="w-6 h-6 text-green-700 dark:text-green-400" />
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-900 dark:text-white">$12.5K</div>
                  <div className="text-green-700 dark:text-green-300 text-sm">Monthly Spend</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-700 dark:text-green-400" />
                <span className="text-green-700 dark:text-green-300 text-sm">+12% vs last month</span>
              </div>
            </div>

            {/* Efficiency Card */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/50 dark:to-blue-800/50 backdrop-blur-xl rounded-2xl border border-blue-200 dark:border-blue-500/30 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-blue-200/50 dark:bg-blue-500/20 rounded-lg">
                  <Sparkles className="w-6 h-6 text-blue-700 dark:text-blue-400" />
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-blue-900 dark:text-white">94.2%</div>
                  <div className="text-blue-700 dark:text-blue-300 text-sm">Efficiency</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <span className="text-blue-700 dark:text-blue-300 text-sm">Optimal performance</span>
              </div>
            </div>

            {/* Active Users Card */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/50 dark:to-purple-800/50 backdrop-blur-xl rounded-2xl border border-purple-200 dark:border-purple-500/30 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-purple-200/50 dark:bg-purple-500/20 rounded-lg">
                  <Activity className="w-6 h-6 text-purple-700 dark:text-purple-400" />
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-purple-900 dark:text-white">24</div>
                  <div className="text-purple-700 dark:text-purple-300 text-sm">Active Users</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-purple-700 dark:text-purple-400" />
                <span className="text-purple-700 dark:text-purple-300 text-sm">$520/user</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sync Modal Preview */}
        <div>
          <h4 className="text-lg font-medium mb-4 text-foreground">
            Data Sync Progress
          </h4>
          <div className="p-6 rounded-lg border border-border bg-card">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <span className="text-sm text-foreground">Initializing sync process...</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <span className="text-sm text-foreground">Checking configured AI providers...</span>
              </div>
              <div className="flex items-center gap-3">
                <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                <span className="text-sm text-foreground">Fetching latest usage data...</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
