import { Tutorial } from './types'

export const aiOptimiseTutorial: Tutorial = {
    id: 'aioptimise',
    slug: 'aioptimise',
    title: 'AIOptimise',
    description: 'Master your AI Chat Assistant to debug code, optimize costs, and get instant technical support.',
    category: 'Features',
    icon: 'Sparkles',
    lastUpdated: '2026-01-05',

    steps: [
        {
            id: 'step-1',
            title: 'Starting a Chat',
            content: `AIOptimise is your intelligent assistant integrated directly into cost guardian.

1. Click the **Sparkles Icon** in the navigation bar.
2. Select **"New Chat"**.
3. Choose a context if needed (e.g., "Current Usage Data" or "Billing History").
4. Type your question.

**Example Queries:**
- *"Why did my spend spike yesterday?"*
- *"Optimize this SQL query for me."*
- *"Explain the difference between GPT-4 and Claude 3 pricing."*`,
            tip: 'Use standard markdown in your prompts for better code formatting.',
            actionUrl: '/aioptimise',
            actionLabel: 'Open Chat',
        },
        {
            id: 'step-2',
            title: 'Analyzing Cost Data',
            content: `AIOptimise can read your real-time usage logs.

Ask questions like:
- *"Show me my top 5 most expensive API calls this week."*
- *"Forecast my spending for next month based on current trends."*
- *"Which department is using the most tokens?"*

The assistant will generate charts and tables to visualize the answer.`,
        },
        {
            id: 'step-3',
            title: 'Code Optimization',
            content: `Paste your API implementation code into the chat. AIOptimise will analyze it for:
- **Redundant calls**: Identifying loops that waste tokens.
- **Model selection**: Suggesting cheaper models for simple tasks.
- **Prompt engineering**: Improving prompts to use fewer tokens.`,
            tip: 'You can paste full files or snippets. The AI handles multiple languages.',
        },
    ],

    faqs: [
        {
            id: 'faq-1',
            question: 'What models power AIOptimise?',
            answer: 'AIOptimise uses a hybrid system, routing simple queries to efficient models and complex reasoning tasks to advanced models like GPT-4 or Claude 3.5 Sonnet to ensure the best balance of speed, cost, and accuracy.',
            tags: ['models', 'tech', 'ai'],
        },
        {
            id: 'faq-2',
            question: 'Is my data private?',
            answer: 'Yes. Your chat history and data are encrypted. We do not use your organization\'s usage data to train our public models without your explicit consent.',
            tags: ['privacy', 'security', 'training'],
        },
        {
            id: 'faq-3',
            question: 'Can AIOptimise take actions for me?',
            answer: 'Currently, AIOptimise is read-only for safety. It can suggest changes and generate configurations, but you must manually apply settings or code changes.',
            tags: ['actions', 'safety', 'capabilities'],
        },
    ],

    shortcuts: [
        {
            label: 'Start New Chat',
            url: '/aioptimise',
            description: 'Open the AI assistant',
            icon: 'MessageSquarePlus',
        },
        {
            label: 'Chat History',
            url: '/aioptimise/history',
            description: 'View past conversations',
            icon: 'History',
        },
    ],

    relatedFeatures: ['dashboard', 'reports', 'alerts'],
}
