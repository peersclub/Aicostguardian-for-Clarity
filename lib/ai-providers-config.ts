/**
 * Centralized AI Providers Configuration
 * This is the single source of truth for all AI provider information across the application.
 * To add a new AI provider, simply add it here and it will be available everywhere.
 */

// Configuration file - no React components here
// Logo components are handled in components/ui/ai-logos.tsx


export interface AIModel {
  name: string
  modelId: string
  inputPrice: number  // $ per 1M tokens
  outputPrice: number // $ per 1M tokens
  context: string     // Context window size
  useCases?: string[] // Use case tags for guidance
  benchmarks?: {      // Industry benchmark scores (0-100)
    mmlu?: number     // Massive Multitask Language Understanding
    humanEval?: number // Code generation benchmark
    mtBench?: number  // Multi-turn conversation benchmark (scaled to 100)
  }
}

export interface AIProvider {
  id: string
  name: string
  displayName: string
  description: string
  color: string
  gradient: string
  models: AIModel[]
  avgCostPer1M: number // Blended average cost
  apiEndpoint?: string
  docsUrl?: string
  enabled: boolean
}

// Main configuration - ONLY EDIT THIS TO ADD/REMOVE PROVIDERS
export const AI_PROVIDERS_CONFIG: AIProvider[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    displayName: 'OpenAI',
    description: 'Industry-leading models with strong reasoning',
    color: '#10a37f',
    gradient: 'from-emerald-500 to-teal-600',
    models: [
      { name: 'GPT-4o', modelId: 'gpt-4o', inputPrice: 2.5, outputPrice: 10, context: '128K', useCases: ['General Purpose', 'Coding', 'Analysis'], benchmarks: { mmlu: 88.7, humanEval: 90.2, mtBench: 91.3 } },
      { name: 'GPT-4o Mini', modelId: 'gpt-4o-mini', inputPrice: 0.15, outputPrice: 0.6, context: '128K', useCases: ['Cost Effective', 'Chat', 'Quick Tasks'], benchmarks: { mmlu: 82.0, humanEval: 87.0, mtBench: 87.5 } },
      { name: 'o1-mini', modelId: 'o1-mini', inputPrice: 3, outputPrice: 12, context: '128K', useCases: ['Reasoning', 'Math', 'Complex Logic'], benchmarks: { mmlu: 85.2, humanEval: 92.4, mtBench: 88.1 } },
      { name: 'GPT-4 Turbo', modelId: 'gpt-4-turbo', inputPrice: 10, outputPrice: 30, context: '128K', useCases: ['Legacy Support', 'Detailed Analysis'], benchmarks: { mmlu: 86.4, humanEval: 87.1, mtBench: 89.0 } }
    ],
    avgCostPer1M: 6.25,
    apiEndpoint: '/api/openai',
    docsUrl: 'https://platform.openai.com/docs',
    enabled: true
  },
  {
    id: 'claude',
    name: 'Claude',
    displayName: 'Anthropic Claude',
    description: 'Advanced reasoning with large context window',
    color: '#cc785c',
    gradient: 'from-orange-500 to-amber-600',
    models: [
      { name: 'Claude 3.5 Sonnet', modelId: 'claude-3-5-sonnet-20241022', inputPrice: 3, outputPrice: 15, context: '200K', useCases: ['Coding', 'Writing', 'Analysis'], benchmarks: { mmlu: 88.7, humanEval: 92.0, mtBench: 90.8 } },
      { name: 'Claude 3.5 Haiku', modelId: 'claude-3-5-haiku-20241022', inputPrice: 0.25, outputPrice: 1.25, context: '200K', useCases: ['Cost Effective', 'Chat', 'Quick Tasks'], benchmarks: { mmlu: 75.2, humanEval: 75.0, mtBench: 78.0 } },
      { name: 'Claude 3 Opus', modelId: 'claude-3-opus-20240229', inputPrice: 15, outputPrice: 75, context: '200K', useCases: ['Complex Reasoning', 'Long Documents'], benchmarks: { mmlu: 86.8, humanEval: 84.9, mtBench: 91.0 } }
    ],
    avgCostPer1M: 9,
    apiEndpoint: '/api/claude',
    docsUrl: 'https://docs.anthropic.com',
    enabled: true
  },
  {
    id: 'gemini',
    name: 'Gemini',
    displayName: 'Google Gemini',
    description: 'Cost-effective with massive context windows',
    color: '#4285f4',
    gradient: 'from-blue-500 to-indigo-600',
    models: [
      { name: 'Gemini 2.0 Flash', modelId: 'gemini-2.0-flash', inputPrice: 0.075, outputPrice: 0.3, context: '1M', useCases: ['Fastest', 'Cost Effective', 'Real-time'], benchmarks: { mmlu: 83.5, humanEval: 74.3, mtBench: 84.0 } },
      { name: 'Gemini 2.0 Flash-Lite', modelId: 'gemini-2.0-flash-lite', inputPrice: 0.04, outputPrice: 0.12, context: '1M', useCases: ['Ultra Budget', 'High Volume'], benchmarks: { mmlu: 78.0, humanEval: 68.0, mtBench: 79.5 } },
      { name: 'Gemini 1.5 Pro', modelId: 'gemini-1.5-pro', inputPrice: 1.25, outputPrice: 5, context: '2M', useCases: ['Long Documents', 'Analysis', 'Multimodal'], benchmarks: { mmlu: 85.9, humanEval: 71.9, mtBench: 87.2 } }
    ],
    avgCostPer1M: 1.8,
    apiEndpoint: '/api/gemini',
    docsUrl: 'https://ai.google.dev/docs',
    enabled: true
  },
  {
    id: 'grok',
    name: 'Grok',
    displayName: 'X.AI Grok',
    description: 'Real-time data with X integration',
    color: '#000000',
    gradient: 'from-gray-700 to-gray-900',
    models: [
      { name: 'Grok 2', modelId: 'grok-2', inputPrice: 5, outputPrice: 15, context: '128K', useCases: ['Real-time Data', 'X/Twitter', 'Current Events'], benchmarks: { mmlu: 79.0, humanEval: 68.5, mtBench: 80.0 } },
      { name: 'Grok 2 Mini', modelId: 'grok-2-mini', inputPrice: 2, outputPrice: 6, context: '128K', useCases: ['Cost Effective', 'Quick Tasks'], benchmarks: { mmlu: 72.0, humanEval: 60.0, mtBench: 74.0 } }
    ],
    avgCostPer1M: 7,
    apiEndpoint: '/api/grok',
    docsUrl: 'https://x.ai/docs',
    enabled: true
  }
]

// Get only enabled providers
export const getEnabledProviders = () => AI_PROVIDERS_CONFIG.filter(p => p.enabled)

// Get provider by ID
export const getProviderById = (id: string) => AI_PROVIDERS_CONFIG.find(p => p.id === id)

// Get provider logo component - returns null for now, will be handled by ai-logos.tsx
export const getProviderLogo = (providerId: string, className: string = "w-6 h-6") => {
  // This function is now handled by components/ui/ai-logos.tsx
  // which has access to React components
  return null
}

// Token usage patterns for different scenarios
export const TOKEN_USAGE_PATTERNS = {
  light: {
    tokensPerMonth: 500000,
    description: '~20 queries/day per user'
  },
  moderate: {
    tokensPerMonth: 2000000,
    description: '~100 queries/day per user'
  },
  heavy: {
    tokensPerMonth: 10000000,
    description: '~500+ queries/day per user'
  }
}

// Company type configurations
export const COMPANY_TYPES = [
  { id: 'startup', name: 'Startup', icon: '🚀', multiplier: 1, discount: 0 },
  { id: 'scaleup', name: 'Scale-up', icon: '📈', multiplier: 0.9, discount: 10 },
  { id: 'enterprise', name: 'Enterprise', icon: '🏢', multiplier: 0.7, discount: 30 }
]

// Team size ranges
export const TEAM_SIZE_RANGES = [
  { id: '1-5', name: '1-5', avg: 3 },
  { id: '6-15', name: '6-15', avg: 10 },
  { id: '16-50', name: '16-50', avg: 30 },
  { id: '51-150', name: '51-150', avg: 100 },
  { id: '150+', name: '150+', avg: 300 }
]

// Model changelog - recent updates and pricing changes
export interface ChangelogEntry {
  date: string
  type: 'price_drop' | 'price_increase' | 'new_model' | 'deprecation' | 'feature' | 'benchmark'
  provider: string
  model?: string
  description: string
  impact?: string // e.g., "-15%", "+20%", "New"
}

export const MODEL_CHANGELOG: ChangelogEntry[] = [
  {
    date: '2026-01-03',
    type: 'benchmark',
    provider: 'all',
    description: 'Added MMLU, HumanEval, and MT-Bench scores to all models',
    impact: 'New'
  },
  {
    date: '2026-01-02',
    type: 'price_drop',
    provider: 'openai',
    model: 'gpt-4o',
    description: 'GPT-4o pricing reduced from $5/$15 to $2.50/$10 per 1M tokens',
    impact: '-50%'
  },
  {
    date: '2025-12-15',
    type: 'new_model',
    provider: 'google',
    model: 'gemini-2.0-flash',
    description: 'Gemini 2.0 Flash released with improved speed and multimodal support',
    impact: 'New'
  },
  {
    date: '2025-12-10',
    type: 'new_model',
    provider: 'anthropic',
    model: 'claude-3-5-haiku',
    description: 'Claude 3.5 Haiku launched - fastest and most affordable Claude model',
    impact: 'New'
  },
  {
    date: '2025-11-20',
    type: 'price_drop',
    provider: 'anthropic',
    model: 'claude-3-5-sonnet',
    description: 'Claude 3.5 Sonnet output price reduced',
    impact: '-25%'
  },
  {
    date: '2025-11-01',
    type: 'new_model',
    provider: 'xai',
    model: 'grok-2',
    description: 'Grok 2 released with 128K context and improved reasoning',
    impact: 'New'
  }
]

// Pricing last updated date
export const PRICING_LAST_UPDATED = 'January 2026'

// Export all provider IDs for iteration
export const AI_PROVIDER_IDS = getEnabledProviders().map(p => p.id)

// Helper to calculate costs
export const calculateProviderCost = (
  providerId: string,
  tokensPerMonth: number,
  companyMultiplier: number = 1
) => {
  const provider = getProviderById(providerId)
  if (!provider) return 0

  const tokensInMillions = tokensPerMonth / 1000000
  const baseCost = provider.avgCostPer1M * tokensInMillions
  return baseCost * companyMultiplier
}