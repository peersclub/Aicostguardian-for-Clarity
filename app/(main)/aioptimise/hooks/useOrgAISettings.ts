'use client'

import { useState, useEffect, useCallback } from 'react'

export interface OrgAISettings {
    defaultAutoOptimize: boolean
    defaultModel: string | null
    defaultProvider: string | null
    allowedModels: string[]
    preferredProviders: string[]
    maxCostPerMessage: number | null
}

const defaultSettings: OrgAISettings = {
    defaultAutoOptimize: true,
    defaultModel: null,
    defaultProvider: null,
    allowedModels: [],
    preferredProviders: [],
    maxCostPerMessage: null,
}

export function useOrgAISettings() {
    const [settings, setSettings] = useState<OrgAISettings>(defaultSettings)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchSettings = useCallback(async () => {
        try {
            setIsLoading(true)
            setError(null)

            const response = await fetch('/api/organization/ai-settings')

            if (!response.ok) {
                if (response.status === 404) {
                    // No org, use defaults
                    setSettings(defaultSettings)
                    return
                }
                throw new Error('Failed to fetch org AI settings')
            }

            const data = await response.json()
            setSettings({
                defaultAutoOptimize: data.defaultAutoOptimize ?? true,
                defaultModel: data.defaultModel ?? null,
                defaultProvider: data.defaultProvider ?? null,
                allowedModels: data.allowedModels ?? [],
                preferredProviders: data.preferredProviders ?? [],
                maxCostPerMessage: data.maxCostPerMessage ?? null,
            })
        } catch (err) {
            console.error('Error fetching org AI settings:', err)
            setError(err instanceof Error ? err.message : 'Unknown error')
            setSettings(defaultSettings)
        } finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchSettings()
    }, [fetchSettings])

    const updateSettings = useCallback(async (updates: Partial<OrgAISettings>) => {
        try {
            const response = await fetch('/api/organization/ai-settings', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            })

            if (!response.ok) {
                throw new Error('Failed to update settings')
            }

            const data = await response.json()
            if (data.success) {
                setSettings(prev => ({ ...prev, ...data.settings }))
            }
            return data
        } catch (err) {
            console.error('Error updating org AI settings:', err)
            throw err
        }
    }, [])

    return {
        settings,
        isLoading,
        error,
        fetchSettings,
        updateSettings,
    }
}
