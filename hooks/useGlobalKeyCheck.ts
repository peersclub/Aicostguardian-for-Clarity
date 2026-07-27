import { useApiKeysContext } from '@/components/providers/ApiKeysProvider'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'

export interface KeyStatus {
  valid: boolean
  count: number
  lastChecked?: Date
  error?: string
}

export interface KeyStatusMap {
  [provider: string]: KeyStatus
}

// All providers that should be tracked (using database IDs)
const ALL_PROVIDERS = ['openai', 'claude', 'gemini', 'grok', 'perplexity'] as const

export const useGlobalKeyCheck = () => {
  const { data: session } = useSession()
  const { keys, isLoading, refreshKeys, hasValidKey, getHealthyProviders } = useApiKeysContext()
  const [keyStatus, setKeyStatus] = useState<KeyStatusMap>({})
  const [hasValidKeysState, setHasValidKeysState] = useState(false)

  // Sync state from shared context to local state structure for backward compatibility
  useEffect(() => {
    if (!isLoading) {
      const newStatus: KeyStatusMap = {}
      let anyValid = false

      // Initialize ALL providers with default "not configured" status
      ALL_PROVIDERS.forEach(provider => {
        newStatus[provider] = {
          valid: false,
          count: 0,
          lastChecked: undefined,
          error: undefined
        }
      })

      // Override with actual status for providers that have keys
      keys.forEach((status, provider) => {
        newStatus[provider] = {
          valid: status.isValid,
          count: status.isValid ? 1 : 0,
          lastChecked: status.lastChecked,
          error: status.error
        }
        if (status.isValid) anyValid = true
      })

      setKeyStatus(newStatus)
      setHasValidKeysState(anyValid)
    }
  }, [keys, isLoading])

  const getProviderStatus = (provider: string): KeyStatus => {
    return keyStatus[provider] || { valid: false, count: 0 }
  }

  const hasProvider = (provider: string): boolean => {
    return hasValidKey(provider as any)
  }

  const getAvailableProviders = (): string[] => {
    return getHealthyProviders()
  }

  return {
    keyStatus,
    checking: isLoading,
    hasValidKeys: hasValidKeysState,
    refresh: refreshKeys,
    getProviderStatus,
    hasProvider,
    getAvailableProviders
  }
}