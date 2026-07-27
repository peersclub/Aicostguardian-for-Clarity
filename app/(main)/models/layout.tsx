import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'AI Model Explorer - Compare GPT-4o, Claude 3.5, Gemini 2.0 | AI Cost Guardian',
    description: 'Compare AI models from OpenAI, Anthropic, Google, and X.AI. Find the best model for your needs with real-time pricing, benchmark scores (MMLU, HumanEval), and intelligent recommendations.',
    keywords: ['AI models', 'GPT-4o', 'Claude 3.5', 'Gemini 2.0', 'AI pricing', 'model comparison', 'MMLU benchmark', 'HumanEval', 'AI cost optimization'],
    openGraph: {
        title: 'AI Model Explorer - Compare 25+ AI Models',
        description: 'Find the perfect AI model for your needs. Compare pricing, benchmarks, and capabilities across OpenAI, Anthropic, Google, and X.AI.',
        type: 'website',
        url: 'https://aicostguardian.com/models',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'AI Model Explorer | AI Cost Guardian',
        description: 'Compare GPT-4o, Claude 3.5 Sonnet, Gemini 2.0 Flash, and more. Real-time pricing and benchmark data.',
    },
}

export default function ModelsLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return children
}
