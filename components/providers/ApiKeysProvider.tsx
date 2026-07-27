'use client'

import { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react'
import { Provider } from '@/lib/core/api-key.service'
import { toast } from 'sonner'

export interface ApiKeyStatus {
    provider: Provider
    isValid: boolean
    isLoading: boolean
    error?: string
    lastChecked?: Date
    model?: string
    health?: 'healthy' | 'degraded' | 'failed'
    rateLimit?: {
        remaining: number
        resetIn: string
    }
}

interface ApiKeysContextValue {
    keys: Map<Provider, ApiKeyStatus>
    isLoading: boolean
    error: string | null
    saveKey: (provider: Provider, key: string) => Promise<boolean>
    deleteKey: (provider: Provider) => Promise<boolean>
    testKey: (provider: Provider) => Promise<boolean>
    testAllKeys: () => Promise<void>
    refreshKeys: () => Promise<void>
    getKeyStatus: (provider: Provider) => ApiKeyStatus | undefined
    hasValidKey: (provider: Provider) => boolean
    getHealthyProviders: () => Provider[]
}

const ApiKeysContext = createContext<ApiKeysContextValue | null>(null)

export function ApiKeysProvider({ children }: { children: ReactNode }) {
    const [keys, setKeys] = useState<Map<Provider, ApiKeyStatus>>(new Map())
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const abortControllerRef = useRef<AbortController | null>(null)
    const isMounted = useRef(true)

    useEffect(() => {
        isMounted.current = true
        return () => {
            isMounted.current = false
        }
    }, [])

    // Fetch all API keys
    const fetchKeys = useCallback(async () => {
        try {
            if (isMounted.current) setIsLoading(true)
            if (isMounted.current) setError(null)

            // Cancel any pending requests
            if (abortControllerRef.current && !abortControllerRef.current.signal.aborted) {
                try {
                    abortControllerRef.current.abort('New request initiated')
                } catch (err) {
                    // Ignore abort errors
                }
            }
            abortControllerRef.current = new AbortController()

            const response = await fetch('/api/api-keys', {
                signal: abortControllerRef.current.signal
            })

            if (!response.ok) {
                throw new Error('Failed to fetch API keys')
            }

            const data = await response.json()

            if (!isMounted.current) return

            const newKeys = new Map<Provider, ApiKeyStatus>()

            // Process fetched keys
            data.keys?.forEach((key: any) => {
                newKeys.set(key.provider, {
                    provider: key.provider,
                    isValid: key.isActive,
                    isLoading: false,
                    lastChecked: key.lastTested ? new Date(key.lastTested) : undefined,
                    health: key.isActive ? 'healthy' : 'failed'
                })
            })

            setKeys(newKeys)
        } catch (err: any) {
            const isAbortError =
                err.name === 'AbortError' ||
                err.message?.includes('abort') ||
                err.message?.includes('unmount') ||
                err.message?.includes('cancelled')

            if (!isAbortError && isMounted.current) {
                // Only log actual errors, not cancellation/unmount noise
                console.error('Error fetching API keys:', err)
                setError(err.message || 'Failed to fetch API keys')
            }
        } finally {
            if (isMounted.current) setIsLoading(false)
        }
    }, [])

    // Save or update an API key
    const saveKey = useCallback(async (provider: Provider, key: string): Promise<boolean> => {
        try {
            // Update UI to show loading
            if (isMounted.current) {
                setKeys(prev => {
                    const updated = new Map(prev)
                    updated.set(provider, {
                        ...updated.get(provider) || { provider, isValid: false },
                        isLoading: true,
                        error: undefined
                    })
                    return updated
                })
            }

            const response = await fetch('/api/api-keys', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ provider, key })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to save API key')
            }

            if (!isMounted.current) return true

            // Update UI with success
            setKeys(prev => {
                const updated = new Map(prev)
                updated.set(provider, {
                    provider,
                    isValid: true,
                    isLoading: false,
                    lastChecked: new Date(),
                    model: data.model,
                    health: 'healthy'
                })
                return updated
            })

            toast.success(`${provider} API key saved successfully`)
            return true
        } catch (err: any) {
            if (!isMounted.current) return false

            // Update UI with error
            setKeys(prev => {
                const updated = new Map(prev)
                updated.set(provider, {
                    ...updated.get(provider) || { provider, isValid: false },
                    isLoading: false,
                    error: err.message
                })
                return updated
            })

            toast.error(`Failed to save ${provider} key: ${err.message}`)
            return false
        }
    }, [])

    // Delete an API key
    const deleteKey = useCallback(async (provider: Provider): Promise<boolean> => {
        try {
            const response = await fetch(`/api/api-keys?provider=${provider}`, {
                method: 'DELETE'
            })

            if (!response.ok) {
                throw new Error('Failed to delete API key')
            }

            if (!isMounted.current) return true

            // Remove from state
            setKeys(prev => {
                const updated = new Map(prev)
                updated.delete(provider)
                return updated
            })

            toast.success(`${provider} API key deleted`)
            return true
        } catch (err: any) {
            if (isMounted.current) {
                toast.error(`Failed to delete ${provider} key: ${err.message}`)
            }
            return false
        }
    }, [])

    // Test a specific API key
    const testKey = useCallback(async (provider: Provider): Promise<boolean> => {
        try {
            // Update UI to show testing
            if (isMounted.current) {
                setKeys(prev => {
                    const updated = new Map(prev)
                    const existing = updated.get(provider)
                    if (existing) {
                        updated.set(provider, { ...existing, isLoading: true })
                    }
                    return updated
                })
            }

            const response = await fetch('/api/api-keys', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ provider })
            })

            const data = await response.json()

            if (!isMounted.current) return data.isValid

            // Update UI with test results
            setKeys(prev => {
                const updated = new Map(prev)
                updated.set(provider, {
                    provider,
                    isValid: data.isValid,
                    isLoading: false,
                    error: data.error,
                    lastChecked: new Date(),
                    model: data.model,
                    health: data.isValid ? 'healthy' : 'failed'
                })
                return updated
            })

            if (data.isValid) {
                toast.success(`${provider} API key is valid`)
            } else {
                toast.error(`${provider} API key is invalid: ${data.error}`)
            }

            return data.isValid
        } catch (err: any) {
            if (!isMounted.current) return false

            setKeys(prev => {
                const updated = new Map(prev)
                const existing = updated.get(provider)
                if (existing) {
                    updated.set(provider, {
                        ...existing,
                        isLoading: false,
                        error: err.message,
                        health: 'failed'
                    })
                }
                return updated
            })

            toast.error(`Failed to test ${provider} key: ${err.message}`)
            return false
        }
    }, [])

    // Test all API keys
    const testAllKeys = useCallback(async () => {
        const providers = Array.from(keys.keys())
        const results = await Promise.allSettled(
            providers.map(provider => testKey(provider))
        )

        if (!isMounted.current) return

        const successful = results.filter(r => r.status === 'fulfilled' && r.value).length
        const failed = results.length - successful

        if (failed > 0) {
            toast.warning(`${successful} keys valid, ${failed} keys invalid or failed to test`)
        } else {
            toast.success(`All ${successful} API keys are valid`)
        }
    }, [keys, testKey])

    // Refresh all keys
    const refreshKeys = useCallback(async () => {
        await fetchKeys()
    }, [fetchKeys])

    // Get status for a specific provider
    const getKeyStatus = useCallback((provider: Provider): ApiKeyStatus | undefined => {
        return keys.get(provider)
    }, [keys])

    // Check if a provider has a valid key
    const hasValidKey = useCallback((provider: Provider): boolean => {
        const status = keys.get(provider)
        return status?.isValid === true
    }, [keys])

    // Get list of healthy providers
    const getHealthyProviders = useCallback((): Provider[] => {
        return Array.from(keys.entries())
            .filter(([_, status]) => status.health === 'healthy')
            .map(([provider]) => provider)
    }, [keys])

    // Initial load
    useEffect(() => {
        fetchKeys()

        return () => {
            if (abortControllerRef.current && !abortControllerRef.current.signal.aborted) {
                try {
                    abortControllerRef.current.abort('Component unmounted')
                } catch (err) {
                    // Ignore abort errors during cleanup
                }
            }
        }
    }, [fetchKeys])

    // Auto-refresh every 5 minutes
    useEffect(() => {
        const interval = setInterval(() => {
            fetchKeys()
        }, 5 * 60 * 1000)

        return () => clearInterval(interval)
    }, [fetchKeys])

    const value: ApiKeysContextValue = {
        keys,
        isLoading,
        error,
        saveKey,
        deleteKey,
        testKey,
        testAllKeys,
        refreshKeys,
        getKeyStatus,
        hasValidKey,
        getHealthyProviders
    }

    return (
        <ApiKeysContext.Provider value={value}>
            {children}
        </ApiKeysContext.Provider>
    )
}

// Hook to use shared API keys state
export function useApiKeysContext() {
    const context = useContext(ApiKeysContext)
    if (!context) {
        throw new Error('useApiKeysContext must be used within an ApiKeysProvider')
    }
    return context
}
