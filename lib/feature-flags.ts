/**
 * Feature Flags
 * 
 * Simple config-based feature toggles for safe rollouts.
 * 
 * Usage:
 *   import { flags, isEnabled } from '@/lib/feature-flags'
 *   
 *   if (isEnabled('new-streaming-ui')) {
 *     // New feature code
 *   }
 *   
 *   // Or get flag value
 *   const mode = flags.get('default-optimization-mode', 'balanced')
 */

import { logger } from '@/lib/logger'

// Feature flag definitions
interface FeatureFlag {
    /** Is the feature enabled by default? */
    enabled: boolean
    /** Description for documentation */
    description: string
    /** Percentage of users to enable for (0-100) */
    rolloutPercentage?: number
    /** Only enable for these user IDs */
    allowedUsers?: string[]
    /** Override value (not just boolean) */
    value?: any
}

// Define all feature flags here
const FEATURE_FLAGS: Record<string, FeatureFlag> = {
    // AI/Chat features
    'claude-native-pdf': {
        enabled: true,
        description: 'Send PDFs natively to Claude/Gemini instead of extracting text',
    },
    'ai-retry-enabled': {
        enabled: true,
        description: 'Enable automatic retry for AI API calls',
    },
    'response-caching': {
        enabled: true,
        description: 'Cache identical AI responses to reduce costs',
    },

    // UI features
    'new-streaming-ui': {
        enabled: true,
        description: 'New optimized streaming message UI',
    },
    'dark-mode-v2': {
        enabled: false,
        description: 'New dark mode color scheme',
        rolloutPercentage: 10,
    },

    // Reliability features
    'circuit-breaker': {
        enabled: true,
        description: 'Enable circuit breaker for AI providers',
    },
    'request-deduplication': {
        enabled: true,
        description: 'Block duplicate requests within 5 minutes',
    },

    // Experimental
    'multi-model-routing': {
        enabled: false,
        description: 'Automatically route to best model per query',
    },
    'real-time-collaboration': {
        enabled: true,
        description: 'Enable real-time thread collaboration features',
    },
}

// Environment variable overrides
// Set FEATURE_FLAG_feature_name=true/false to override
function getEnvOverride(flagName: string): boolean | undefined {
    const envKey = `FEATURE_FLAG_${flagName.replace(/-/g, '_').toUpperCase()}`
    const envValue = process.env[envKey]

    if (envValue === 'true') return true
    if (envValue === 'false') return false
    return undefined
}

/**
 * Check if a feature is enabled
 */
export function isEnabled(flagName: string, userId?: string): boolean {
    // Check environment override first
    const envOverride = getEnvOverride(flagName)
    if (envOverride !== undefined) {
        return envOverride
    }

    const flag = FEATURE_FLAGS[flagName]
    if (!flag) {
        logger.warn('Unknown feature flag', { flagName })
        return false
    }

    // Check if user is in allowed list
    if (flag.allowedUsers && userId) {
        if (flag.allowedUsers.includes(userId)) {
            return true
        }
    }

    // Check rollout percentage
    if (flag.rolloutPercentage !== undefined && userId) {
        // Simple hash of userId to determine if in rollout
        let hash = 0
        for (let i = 0; i < userId.length; i++) {
            hash = ((hash << 5) - hash) + userId.charCodeAt(i)
            hash = hash & hash
        }
        const percentage = Math.abs(hash) % 100
        return percentage < flag.rolloutPercentage
    }

    return flag.enabled
}

/**
 * Get a feature flag value (for non-boolean flags)
 */
export function getFlagValue<T>(flagName: string, defaultValue: T): T {
    const flag = FEATURE_FLAGS[flagName]
    if (!flag) return defaultValue
    return (flag.value as T) ?? defaultValue
}

/**
 * Get all feature flags (for admin panel)
 */
export function getAllFlags(): Record<string, FeatureFlag> {
    return { ...FEATURE_FLAGS }
}

/**
 * Feature flags helper object
 */
export const flags = {
    isEnabled,
    get: getFlagValue,
    getAll: getAllFlags,
}

export { FEATURE_FLAGS }
export type { FeatureFlag }
