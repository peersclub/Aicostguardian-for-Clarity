import { useState, useCallback, useRef } from 'react'
import { toast } from 'sonner'

export interface PromptAnalysis {
    complexity: 'simple' | 'moderate' | 'complex' | 'expert'
    type: 'question' | 'code' | 'creative' | 'analysis' | 'task'
    estimatedTokens: number
    suggestedModel: string
    confidence: number
    features: string[]
    warnings?: string[]
    optimizations?: string[]
}

export function usePromptAnalysis() {
    const [isAnalyzing, setIsAnalyzing] = useState(false)
    const [analysis, setAnalysis] = useState<PromptAnalysis | null>(null)
    const abortControllerRef = useRef<AbortController | null>(null)

    const analyze = useCallback(async (prompt: string) => {
        // Cancel previous request if exists
        if (abortControllerRef.current) {
            abortControllerRef.current.abort()
        }

        // Don't analyze empty or very short prompts
        if (!prompt || prompt.trim().length < 10) {
            setAnalysis(null)
            setIsAnalyzing(false)
            return
        }

        setIsAnalyzing(true)
        const abortController = new AbortController()
        abortControllerRef.current = abortController

        try {
            const response = await fetch('/api/aioptimise/analyze-prompt', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ prompt }),
                signal: abortController.signal,
            })

            if (!response.ok) {
                throw new Error('Analysis failed')
            }

            const data = await response.json()
            setAnalysis(data)
        } catch (error: any) {
            if (error.name === 'AbortError') return
            console.error('Error analyzing prompt:', error)
            // Silent error - don't disturb user flow for background analysis failure
        } finally {
            if (abortControllerRef.current === abortController) {
                setIsAnalyzing(false)
                abortControllerRef.current = null
            }
        }
    }, [])

    return {
        isAnalyzing,
        analysis,
        analyze
    }
}
