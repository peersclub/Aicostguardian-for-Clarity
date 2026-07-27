import { Tutorial } from './types'

export const modelsTutorial: Tutorial = {
    id: 'models',
    slug: 'models',
    title: 'AI Model Comparison',
    description: 'Understand the differences between models to choose the right balance of cost and performance.',
    category: 'Resources',
    icon: 'Brain',
    lastUpdated: '2026-01-05',

    steps: [
        {
            id: 'step-1',
            title: 'Comparing Costs',
            content: `Model prices vary continuously.
            
Visit the **Model Registry** to see a live comparison table of:
- Input cost per 1k tokens
- Output cost per 1k tokens
- Context window size
- Provider (OpenAI, Anthropic, etc.)`,
            actionUrl: '/resources/models',
            actionLabel: 'Model Registry',
        },
        {
            id: 'step-2',
            title: 'Performance Benchmarks',
            content: `Cost isn't everything.
            
Use our benchmark scores (MMLU, HumanEval) to judge reasoning capability.
- **High Reasoning**: GPT-4, Claude 3.5 Sonnet (Good for complex logic)
- **High Speed**: GPT-4o-mini, Claude Haiku (Good for chatbots, simple tasks)`,
        },
        {
            id: 'step-3',
            title: 'Switching Models',
            content: `Update your apps easily.
            
If you use our Proxy, you can map a generic alias (e.g., \`model: "fast"\`) to a specific provider model in the dashboard settings, allowing you to switch providers without code changes.`,
        },
    ],

    faqs: [
        {
            id: 'faq-1',
            question: 'How often are prices updated?',
            answer: 'We update our pricing database daily based on official provider documentation.',
            tags: ['pricing', 'updates', 'data'],
        },
        {
            id: 'faq-2',
            question: 'What is a "Token"?',
            answer: 'A token is roughly 0.75 words. 1,000 tokens is about 750 words (a single-spaced page of text). Prices are usually quoted per 1 Million tokens.',
            tags: ['basics', 'tokens', 'definitions'],
        },
    ],

    shortcuts: [
        {
            label: 'Model Registry',
            url: '/resources/models',
            description: 'Compare prices & specs',
            icon: 'Table',
        },
    ],

    relatedFeatures: ['dashboard', 'aioptimise'],
}
