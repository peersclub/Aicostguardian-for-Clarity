import { Tutorial } from './types'

export const apiKeysTutorial: Tutorial = {
    id: 'api-keys',
    slug: 'api-keys',
    title: 'API Keys Management',
    description: 'Securely manage your provider API keys and control how they are used across your organization.',
    category: 'Organization',
    icon: 'Key',
    lastUpdated: '2026-01-05',

    steps: [
        {
            id: 'step-1',
            title: 'Adding a Provider Key',
            content: `Connect your AI providers to start tracking expenses.
            
1. Navigate to **Settings** → **API Keys**.
2. Click **"Add New Key"**.
3. Select the Provider (OpenAI, Anthropic, Google, etc.).
4. Paste your key (starts with \`sk-...\`).
5. (Optional) Assign a friendly name and spending limit.`,
            actionUrl: '/settings/api-keys',
            actionLabel: 'Manage Keys',
            tip: 'We encrypt all keys at rest using AES-256 encryption.',
        },
        {
            id: 'step-2',
            title: 'Key Scoping',
            content: `Restrict keys to specific departments or projects.
            
When adding or editing a key, use the **Scope** dropdown to assign it to a Department. Only members of that department will be able to make calls using that key through the proxy.`,
        },
        {
            id: 'step-3',
            title: 'Rotating Keys',
            content: `For security, rotate keys regularly.
            
1. Add the new key first.
2. Update your applications to use the new key ID (if using our proxy).
3. Delete the old key from the dashboard only after verifying traffic has moved.`,
        },
    ],

    faqs: [
        {
            id: 'faq-1',
            question: 'Can I view the full key after saving?',
            answer: 'No. For security, we only show the last 4 characters. If you lose a key, you must generate a new one from your provider and update it here.',
            tags: ['security', 'view', 'hide'],
        },
        {
            id: 'faq-2',
            question: 'How do spending limits work on keys?',
            answer: 'If you set a limit of $50/mo on a key, our proxy will reject requests once that limit is reached. Note: This only works if you use the AI Cost Guardian proxy URL.',
            tags: ['limits', 'proxy', 'budget'],
        },
    ],

    shortcuts: [
        {
            label: 'Add New Key',
            url: '/settings/api-keys/new',
            description: 'Connect a provider',
            icon: 'Plus',
        },
    ],

    relatedFeatures: ['dashboard', 'alerts'],
}
