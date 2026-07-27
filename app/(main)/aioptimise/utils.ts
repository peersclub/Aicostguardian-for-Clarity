import { formatDistanceToNow, format, isValid } from 'date-fns'
import { MODELS } from './constants'
import { PromptAnalysis } from './types'
import { getAIProviderLogoWithFallback } from '@/components/ui/ai-logos'

export const getProviderIcon = (provider: string, className: string = "w-4 h-4") => {
    return getAIProviderLogoWithFallback(provider, className, true)
}


export const analyzePrompt = (prompt: string, mode: string): PromptAnalysis => {
    const wordCount = prompt?.split(' ').length ?? 0
    const hasCode = /```|function|class|const|let|var|import|export/.test(prompt)
    const hasQuestion = /\?|how|what|why|when|where|who/.test(prompt.toLowerCase())
    const hasAnalysis = /analyze|compare|evaluate|assess|review/.test(prompt.toLowerCase())
    const hasWebQuery = /latest|current|news|recent|today|2024|2025/.test(prompt.toLowerCase())

    let complexity: PromptAnalysis['complexity'] = 'simple'
    if (wordCount > 100 || hasCode) complexity = 'moderate'
    if (wordCount > 300 || (hasCode && hasAnalysis)) complexity = 'complex'
    if (wordCount > 500 || prompt.includes('architecture') || prompt.includes('system design')) complexity = 'expert'

    const suggestedModelId = complexity === 'simple' ? 'gemini-pro' :
        complexity === 'expert' ? 'claude-3-opus' : 'gpt-4o'
    const suggestedModel = MODELS.find(m => m.id === suggestedModelId)!

    const estimatedTokens = Math.ceil(wordCount * 1.3)
    const estimatedCost = (estimatedTokens / 1000) * suggestedModel.inputCost

    return {
        complexity,
        type: hasCode ? 'code' : hasAnalysis ? 'analysis' : hasQuestion ? 'question' : 'task',
        category: hasCode ? 'technical' : hasAnalysis ? 'analytical' : 'conversational',
        suggestedModel: suggestedModelId,
        estimatedTokens,
        confidence: complexity === 'simple' ? 0.9 : complexity === 'moderate' ? 0.75 : 0.6,
        features: [
            ...(hasCode ? ['code'] : []),
            ...(hasQuestion ? ['question'] : []),
            ...(hasAnalysis ? ['analysis'] : []),
            ...(hasWebQuery ? ['web-search'] : [])
        ],
        requiresContext: hasQuestion || hasAnalysis,
        requiresWeb: hasWebQuery || mode === 'web',
        estimatedCost
    }
}

export const formatDate = (dateString: string | Date | undefined) => {
    try {
        if (!dateString) {
            return 'Just now'
        }

        const date = typeof dateString === 'string' ? new Date(dateString) : dateString
        if (!isValid(date)) {
            return 'Just now'
        }

        const now = new Date()
        const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)

        if (diffInHours < 24) {
            return formatDistanceToNow(date, { addSuffix: true })
        } else {
            return format(date, 'MMM d, yyyy')
        }
    } catch (error) {
        console.error('Date formatting error:', error)
        return 'Invalid date'
    }
}

export const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
