// API route - runs on server by default

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { prisma } from '@/lib/prisma'
import { decrypt } from '@/lib/encryption'

// Provider account URLs for quick access
export const PROVIDER_ACCOUNT_URLS: Record<string, string> = {
    openai: 'https://platform.openai.com/account/usage',
    anthropic: 'https://console.anthropic.com/settings/plans',
    claude: 'https://console.anthropic.com/settings/plans',
    gemini: 'https://aistudio.google.com/app/plan',
    google: 'https://aistudio.google.com/app/plan',
    groq: 'https://console.groq.com/settings/usage',
    mistral: 'https://console.mistral.ai/usage',
    perplexity: 'https://www.perplexity.ai/settings/api',
    grok: 'https://console.x.ai/team',
}

interface UsageData {
    provider: string
    hasData: boolean
    accountUrl: string
    usage?: {
        totalTokens?: number
        totalCost?: number
        period?: string
    }
    error?: string
}

/**
 * Fetch OpenAI usage data
 */
async function fetchOpenAIUsage(apiKey: string): Promise<UsageData> {
    const provider = 'openai'
    const accountUrl = PROVIDER_ACCOUNT_URLS[provider]

    try {
        // Get usage for current month
        const now = new Date()
        const startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        const endDate = now

        const response = await fetch(
            `https://api.openai.com/v1/usage?start_date=${startDate.toISOString().split('T')[0]}&end_date=${endDate.toISOString().split('T')[0]}`,
            {
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                },
            }
        )

        if (!response.ok) {
            // OpenAI usage API may not be available for all accounts
            return {
                provider,
                hasData: false,
                accountUrl,
                error: 'Usage API not available'
            }
        }

        const data = await response.json()

        // Aggregate usage data
        let totalTokens = 0
        let totalCost = 0

        if (data.data && Array.isArray(data.data)) {
            for (const day of data.data) {
                totalTokens += day.n_context_tokens_total || 0
                totalTokens += day.n_generated_tokens_total || 0
                // Note: OpenAI usage API doesn't return cost directly
            }
        }

        return {
            provider,
            hasData: true,
            accountUrl,
            usage: {
                totalTokens,
                period: `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`
            }
        }
    } catch (error) {
        console.error('[Balance] OpenAI usage fetch error:', error)
        return {
            provider,
            hasData: false,
            accountUrl,
            error: 'Failed to fetch usage data'
        }
    }
}

/**
 * GET /api/api-keys/balance
 * Fetch usage/balance data for all user's API keys
 */
export async function GET(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Get user's API keys
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: {
                apiKeys: {
                    where: { isActive: true },
                    select: {
                        id: true,
                        provider: true,
                        encryptedKey: true,
                    }
                }
            }
        })

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 })
        }

        const results: UsageData[] = []

        // Process each key
        for (const key of user.apiKeys) {
            const provider = key.provider.toLowerCase()
            const accountUrl = PROVIDER_ACCOUNT_URLS[provider] || ''

            // For now, only attempt to fetch usage for OpenAI
            // Other providers can be added as their APIs become available
            if (provider === 'openai') {
                try {
                    const decryptedKey = decrypt(key.encryptedKey)
                    const usage = await fetchOpenAIUsage(decryptedKey)
                    results.push(usage)
                } catch {
                    results.push({
                        provider,
                        hasData: false,
                        accountUrl,
                        error: 'Failed to decrypt key'
                    })
                }
            } else {
                // For unsupported providers, just return the account URL
                results.push({
                    provider,
                    hasData: false,
                    accountUrl,
                    error: 'Usage API not supported'
                })
            }
        }

        // Also include account URLs for providers without keys (for reference)
        const configuredProviders = new Set(results.map(r => r.provider))
        for (const [provider, url] of Object.entries(PROVIDER_ACCOUNT_URLS)) {
            if (!configuredProviders.has(provider) && provider !== 'claude' && provider !== 'google') {
                results.push({
                    provider,
                    hasData: false,
                    accountUrl: url
                })
            }
        }

        return NextResponse.json({
            success: true,
            data: results,
            providerUrls: PROVIDER_ACCOUNT_URLS
        })
    } catch (error) {
        console.error('[Balance] Error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch balance data' },
            { status: 500 }
        )
    }
}
