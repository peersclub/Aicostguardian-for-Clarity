export enum KeyType {
    STANDARD = 'STANDARD',
    ADMIN = 'ADMIN',
    USAGE_TRACKING = 'USAGE_TRACKING'
}

export class KeyNotAvailableError extends Error {
    readonly provider?: string;
    constructor(message: string = 'API key not available', provider?: string) {
        super(message);
        this.name = 'KeyNotAvailableError';
        this.provider = provider;
    }
}

export class KeyExpiredError extends Error {
    readonly provider?: string;
    constructor(message: string = 'API key expired', provider?: string) {
        super(message);
        this.name = 'KeyExpiredError';
        this.provider = provider;
    }
}

export class KeyQuotaExceededError extends Error {
    readonly provider?: string;
    constructor(message: string = 'API key quota exceeded', provider?: string) {
        super(message);
        this.name = 'KeyQuotaExceededError';
        this.provider = provider;
    }
}

export interface ValidationResult {
    valid: boolean
    keyType?: KeyType
    error?: string
    capabilities?: {
        models?: string[]
        [key: string]: any
    }
}

export interface ApiKey {
    id: string
    provider: string
    type: KeyType
    isActive: boolean
    lastUsed?: string
    lastTested?: string
    createdAt: string
    encryptedKey: string
    metadata?: any
}

class ApiKeyManager {
    async validateKey(provider: string, key: string): Promise<ValidationResult> {
        try {
            const response = await fetch('/api/api-keys/validate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ provider, apiKey: key })
            })

            if (!response.ok) {
                const error = await response.json()
                return { valid: false, error: error.message || 'Validation failed' }
            }

            const result = await response.json()
            return {
                valid: result.valid,
                keyType: (result.keyType as KeyType) || KeyType.STANDARD,
                error: result.error,
                capabilities: result.details
            }
        } catch (error) {
            return { valid: false, error: 'Network error during validation' }
        }
    }

    async testKey(provider: string, key: string): Promise<{ success: boolean; response?: string; latency?: number; error?: string }> {
        try {
            const response = await fetch('/api/api-keys/validate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ provider, apiKey: key, test: true })
            })

            const result = await response.json()

            if (result.test) {
                return {
                    success: result.test.success,
                    response: result.test.response || result.test.message,
                    latency: result.test.latency,
                    error: result.test.error
                }
            }

            return { success: result.valid, error: result.error }
        } catch (error) {
            return { success: false, error: 'Network error during testing' }
        }
    }

    async validateBatch(keys: Array<{ provider: string; key: string }>): Promise<{ results: Map<string, ValidationResult>; summary: { valid: number; invalid: number } }> {
        const results = new Map<string, ValidationResult>()
        let validCount = 0
        let invalidCount = 0

        // Process in parallel
        await Promise.all(keys.map(async ({ provider, key }) => {
            const result = await this.validateKey(provider, key)
            results.set(`${provider}:${key}`, result)
            if (result.valid) validCount++
            else invalidCount++
        }))

        return { results, summary: { valid: validCount, invalid: invalidCount } }
    }

    async getKeys(userId?: string): Promise<ApiKey[]> {
        try {
            const response = await fetch('/api/api-keys')
            if (!response.ok) throw new Error('Failed to fetch keys')
            const data = await response.json()
            return data.keys || []
        } catch (error) {
            console.error('Error fetching keys:', error)
            return []
        }
    }
}

export const apiKeyManager = new ApiKeyManager()
