import { MessageSquare, Code, Brain, Sparkles, Zap, Globe, Database } from 'lucide-react'
import { ModelOption } from './types'

export const MODES = [
    {
        id: 'chat',
        label: 'Chat',
        icon: MessageSquare,
        description: 'General conversation',
        color: 'text-blue-400'
    },
    {
        id: 'coding',
        label: 'Code',
        icon: Code,
        description: 'Programming assistance',
        color: 'text-purple-400'
    },
    {
        id: 'analysis',
        label: 'Analysis',
        icon: Brain,
        description: 'Data & research',
        color: 'text-green-400'
    },
    {
        id: 'creative',
        label: 'Creative',
        icon: Sparkles,
        description: 'Writing & ideation',
        color: 'text-yellow-400'
    },
    {
        id: 'focus',
        label: 'Focus',
        icon: Zap,
        description: 'Quick, concise answers',
        color: 'text-orange-400'
    },
    {
        id: 'web',
        label: 'Web Search',
        icon: Globe,
        description: 'Search the web for current information',
        color: 'text-cyan-400'
    },
    {
        id: 'internal',
        label: 'Internal Data',
        icon: Database,
        description: 'Search company knowledge base',
        color: 'text-red-400'
    }
]

export const MODELS: ModelOption[] = [
    {
        id: 'gpt-4o',
        name: 'GPT-4o',
        provider: 'openai',
        contextLength: 128000,
        inputCost: 0.005,
        outputCost: 0.015,
        speed: 'medium',
        capabilities: ['reasoning', 'coding', 'analysis', 'creative', 'vision'],
        requiresApiKey: true
    },
    {
        id: 'gpt-4o-mini',
        name: 'GPT-4o Mini',
        provider: 'openai',
        contextLength: 128000,
        inputCost: 0.00015,
        outputCost: 0.0006,
        speed: 'fast',
        capabilities: ['reasoning', 'coding', 'analysis', 'creative', 'vision'],
        requiresApiKey: true
    },
    {
        id: 'gpt-4-turbo',
        name: 'GPT-4 Turbo',
        provider: 'openai',
        contextLength: 128000,
        inputCost: 0.01,
        outputCost: 0.03,
        speed: 'medium',
        capabilities: ['reasoning', 'coding', 'analysis', 'creative', 'vision'],
        requiresApiKey: true
    },
    {
        id: 'gpt-3.5-turbo',
        name: 'GPT-3.5 Turbo',
        provider: 'openai',
        contextLength: 16385,
        inputCost: 0.0005,
        outputCost: 0.0015,
        speed: 'fast',
        capabilities: ['reasoning', 'coding', 'analysis', 'creative'],
        requiresApiKey: true
    },
    {
        id: 'claude-3-opus-20240229',
        name: 'Claude 3 Opus',
        provider: 'claude',
        contextLength: 200000,
        inputCost: 0.015,
        outputCost: 0.075,
        speed: 'slow',
        capabilities: ['reasoning', 'coding', 'analysis', 'creative', 'vision'],
        requiresApiKey: true
    },
    {
        id: 'claude-3-5-sonnet-latest',
        name: 'Claude 3.5 Sonnet',
        provider: 'claude',
        contextLength: 200000,
        inputCost: 0.003,
        outputCost: 0.015,
        speed: 'medium',
        capabilities: ['reasoning', 'coding', 'analysis', 'vision'],
        requiresApiKey: true
    },
    {
        id: 'claude-3-5-haiku-20241022',
        name: 'Claude 3.5 Haiku',
        provider: 'claude',
        contextLength: 200000,
        inputCost: 0.0008,
        outputCost: 0.004,
        speed: 'fast',
        capabilities: ['reasoning', 'coding', 'analysis'],
        requiresApiKey: true
    },
    {
        id: 'claude-3-sonnet-20240229',
        name: 'Claude 3 Sonnet',
        provider: 'claude',
        contextLength: 200000,
        inputCost: 0.003,
        outputCost: 0.015,
        speed: 'medium',
        capabilities: ['reasoning', 'coding', 'analysis', 'vision'],
        requiresApiKey: true
    },
    {
        id: 'gemini-1.5-pro',
        name: 'Gemini 1.5 Pro',
        provider: 'gemini',
        contextLength: 2000000,
        inputCost: 0.0035,
        outputCost: 0.0105,
        speed: 'medium',
        capabilities: ['reasoning', 'coding', 'analysis', 'creative', 'vision'],
        requiresApiKey: true
    },
    {
        id: 'gemini-1.5-flash',
        name: 'Gemini 1.5 Flash',
        provider: 'gemini',
        contextLength: 1000000,
        inputCost: 0.00035,
        outputCost: 0.00105,
        speed: 'fast',
        capabilities: ['reasoning', 'analysis', 'creative', 'vision'],
        requiresApiKey: true
    },
    {
        id: 'gemini-pro',
        name: 'Gemini Pro',
        provider: 'gemini',
        contextLength: 32000,
        inputCost: 0.0005,
        outputCost: 0.0015,
        speed: 'fast',
        capabilities: ['reasoning', 'analysis', 'creative'],
        requiresApiKey: true
    },
    {
        id: 'mistral-large',
        name: 'Mistral Large',
        provider: 'mistral',
        contextLength: 32000,
        inputCost: 0.008,
        outputCost: 0.024,
        speed: 'medium',
        capabilities: ['reasoning', 'coding', 'analysis', 'creative'],
        requiresApiKey: true
    },
    {
        id: 'mistral-medium',
        name: 'Mistral Medium',
        provider: 'mistral',
        contextLength: 32000,
        inputCost: 0.0027,
        outputCost: 0.0081,
        speed: 'fast',
        capabilities: ['reasoning', 'coding', 'analysis'],
        requiresApiKey: true
    },
    {
        id: 'pplx-7b-online',
        name: 'Perplexity 7B Online',
        provider: 'perplexity',
        contextLength: 4096,
        inputCost: 0.0007,
        outputCost: 0.0028,
        speed: 'fast',
        capabilities: ['reasoning', 'analysis', 'web-search'],
        requiresApiKey: true
    },
    {
        id: 'pplx-70b-online',
        name: 'Perplexity 70B Online',
        provider: 'perplexity',
        contextLength: 4096,
        inputCost: 0.001,
        outputCost: 0.001,
        speed: 'medium',
        capabilities: ['reasoning', 'analysis', 'web-search'],
        requiresApiKey: true
    },
    {
        id: 'grok-beta',
        name: 'Grok Beta',
        provider: 'grok',
        contextLength: 131072,
        inputCost: 0.000005,
        outputCost: 0.000015,
        speed: 'fast',
        capabilities: ['reasoning', 'humor', 'real-time'],
        requiresApiKey: true
    }
]
