import { Tutorial } from './types'

export const integrationsTutorial: Tutorial = {
    id: 'integrations',
    slug: 'integrations',
    title: 'Integrations',
    description: 'Connect AI Cost Guardian with Slack, Jira, GitHub, and more.',
    category: 'Settings',
    icon: 'Puzzle',
    lastUpdated: '2026-01-05',

    steps: [
        {
            id: 'step-1',
            title: 'Available Integrations',
            content: `Extend your workflow.
            
- **Slack**: Receive real-time alerts and daily digests.
- **Jira**: Automatically create tickets when budget anomalies are detected.
- **GitHub**: Scan pull requests for potential cost impacts (CI/CD pipeline).
- **Webhooks**: Build custom integrations with your own internal tools.`,
            actionUrl: '/settings/integrations',
            actionLabel: 'View Integrations',
        },
        {
            id: 'step-2',
            title: 'Configuring Webhooks',
            content: `Push data to your servers.
            
1. Go to **Settings** → **Webhooks**.
2. Click **Add Endpoint**.
3. Enter your URL and select events to subscribe to (e.g., \`alert.triggered\`, \`report.generated\`).
4. We send a POST request with a JSON payload whenever that event occurs.`,
            tip: 'Use the "Test" button to send a sample payload to your server.',
        },
    ],

    faqs: [
        {
            id: 'faq-1',
            question: 'Do you support Microsoft Teams?',
            answer: 'Not natively yet, but you can use our Webhooks feature to send data to a Microsoft Teams Incoming Webhook URL.',
            tags: ['teams', 'microsoft', 'webhooks'],
        },
        {
            id: 'faq-2',
            question: 'Are integrations secure?',
            answer: 'Yes. We use standard OAuth2 flows for services like Slack and GitHub. We never see or store your passwords.',
            tags: ['security', 'oauth', 'auth'],
        },
    ],

    shortcuts: [
        {
            label: 'Integrations Hub',
            url: '/settings/integrations',
            description: 'Connect tools',
            icon: 'Link',
        },
    ],

    relatedFeatures: ['alerts', 'api-keys'],
}
