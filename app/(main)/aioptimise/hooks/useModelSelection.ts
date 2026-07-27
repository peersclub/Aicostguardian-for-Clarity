'use client'

import { useCallback, useMemo } from 'react'
import { MODELS } from '../constants'
import { PromptAnalysis, ModelOption } from '../types'

interface UseModelSelectionOptions {
    projectContext: any
    promptAnalysis: PromptAnalysis | null
    autoOptimize: boolean
    selectedModel: ModelOption
    hasValidKey: (provider: string) => boolean
}

/**
 * Hook for model selection logic
 * 
 * Handles:
 * - Selecting optimal model based on prompt analysis
 * - Getting effective model based on priority (override > project > auto > selected)
 * - Checking model availability based on API keys
 * - Mapping providers for API key validation
 */
export function useModelSelection({
    projectContext,
    promptAnalysis,
    autoOptimize,
    selectedModel,
    hasValidKey,
}: UseModelSelectionOptions) {

    /**
     * Map display providers to API key providers
     */
    const getApiKeyProvider = useCallback((provider: string): string => {
        const providerMap: Record<string, string> = {
            'anthropic': 'claude',
            'gemini': 'gemini',
            'openai': 'openai',
            'mistral': 'mistral',
            'perplexity': 'perplexity',
            'grok': 'grok',
            'cohere': 'cohere'
        }
        return providerMap[provider] || provider
    }, [])

    /**
     * Check if project settings are overriding dropdown selection
     */
    const isProjectSettingsActive = useMemo(() => {
        return !!(projectContext?.defaultModel && projectContext?.defaultProvider &&
            MODELS.find(m => m.id === projectContext.defaultModel && m.provider === projectContext.defaultProvider))
    }, [projectContext])

    /**
     * Select optimal model based on prompt analysis or heuristics
     */
    const selectOptimalModel = useCallback(async (text: string): Promise<ModelOption> => {
        // 1. Use existing detailed analysis if available
        if (promptAnalysis?.suggestedModel) {
            const suggested = MODELS.find(m => m.id === promptAnalysis.suggestedModel)
            if (suggested) return suggested
        }

        // 2. Simple fallback heuristics
        // Code or long context -> Stronger model
        if (text.includes('```') || text.length > 500) {
            return MODELS.find(m => m.id === 'claude-3-5-sonnet-20240620') || MODELS[0]
        }

        // Default to first available model (usually fast/standard)
        return MODELS[0]
    }, [promptAnalysis])

    /**
     * Get effective model based on priority:
     * 1. Model override (for specific calls)
     * 2. Project context settings
     * 3. Auto-optimize with prompt analysis
     * 4. UI dropdown selection
     */
    const getEffectiveModel = useCallback(async (text: string, modelOverride?: ModelOption): Promise<ModelOption> => {
        // Priority 1: Model override (for specific calls)
        if (modelOverride) return modelOverride

        // Priority 2: Project context settings (defaultModel/defaultProvider)
        if (projectContext?.defaultModel && projectContext?.defaultProvider) {
            const projectModel = MODELS.find(m =>
                m.id === projectContext.defaultModel && m.provider === projectContext.defaultProvider
            )
            if (projectModel) {
                return projectModel
            }
        }

        // Priority 3: UI dropdown selection (fallback when no project settings)
        if (autoOptimize && promptAnalysis?.suggestedModel) {
            const suggested = MODELS.find(m => m.id === promptAnalysis.suggestedModel)
            if (suggested) return suggested
        }

        return selectedModel
    }, [projectContext, autoOptimize, promptAnalysis, selectedModel])

    /**
     * Check if model is available based on API key
     */
    const isModelAvailable = useCallback((model: ModelOption): boolean => {
        return !model.requiresApiKey || hasValidKey(getApiKeyProvider(model.provider))
    }, [hasValidKey, getApiKeyProvider])

    /**
     * Get available models (those with valid API keys)
     */
    const availableModels = useMemo(() => {
        return MODELS.filter(model => isModelAvailable(model))
    }, [isModelAvailable])

    /**
     * Get recommended model based on current context
     */
    const recommendedModel = useMemo(() => {
        if (isProjectSettingsActive && projectContext?.defaultModel) {
            return MODELS.find(m => m.id === projectContext.defaultModel) || selectedModel
        }
        if (autoOptimize && promptAnalysis?.suggestedModel) {
            return MODELS.find(m => m.id === promptAnalysis.suggestedModel) || selectedModel
        }
        return selectedModel
    }, [isProjectSettingsActive, projectContext, autoOptimize, promptAnalysis, selectedModel])

    return {
        // Functions
        selectOptimalModel,
        getEffectiveModel,
        isModelAvailable,
        getApiKeyProvider,

        // Computed values
        isProjectSettingsActive,
        availableModels,
        recommendedModel,

        // All models for reference
        allModels: MODELS,
    }
}
