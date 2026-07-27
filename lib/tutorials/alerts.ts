import { Tutorial } from './types'

export const alertsTutorial: Tutorial = {
    id: 'alerts',
    slug: 'alerts',
    title: 'Alerts & Notifications',
    description: 'Configure smart rules to get notified about spending spikes, budget overruns, and anomalies.',
    category: 'Monitoring',
    icon: 'Bell',
    lastUpdated: '2026-01-05',

    steps: [
        {
            id: 'step-1',
            title: 'Creating an Alert Rule',
            content: `Prevent billing shocks by improved monitoring.

1. Go to **Alerts** → **Create Rule**.
2. **Choose Trigger Type**:
   - **Budget Threshold**: "Notify when 80% of budget is reached."
   - **Spending Spike**: "Notify if daily spend exceeds $50."
   - **Anomaly**: "Notify on unusual usage patterns."
3. **Set Thresholds**: Define the specific dollar amount or percentage.
4. **Select Channels**: Choose Email, Slack, or In-App notifications.
5. Click **Create Alert**.`,
            actionUrl: '/alerts',
            actionLabel: 'Manage Alerts',
        },
        {
            id: 'step-2',
            title: 'Slack Integration',
            content: `Get alerts where your team works.

1. Go to **Settings** → **Integrations**.
2. Click **Connect Slack**.
3. Authorize the AI Cost Guardian bot.
4. In your Alert Rules, select specific Slack channels for different types of alerts (e.g., #billing-alerts vs #eng-alerts).`,
            actionUrl: '/settings/integrations',
            actionLabel: 'Connect Integrations',
        },
        {
            id: 'step-3',
            title: 'Managing Notifications',
            content: `Control the noise.

- **Snooze**: Temporarily silence an alert for 24 hours.
- **Digest**: Switch from real-time to a Daily or Weekly summary string.
- **Severity**: Mark alerts as "Info", "Warning", or "Critical" to filter them effectively.`,
        },
    ],

    faqs: [
        {
            id: 'faq-1',
            question: 'How fast are alerts triggered?',
            answer: 'Spike and Threshold alerts are processed every 5 minutes. Anomaly detection runs hourly to analyze trends.',
            tags: ['latency', 'speed', 'real-time'],
        },
        {
            id: 'faq-2',
            question: 'Can I set alerts for specific users?',
            answer: 'Yes! When creating a rule, you can filter by User, Department, or Model. For example, "Alert me if User X spends more than $10 today".',
            tags: ['filters', 'users', 'granularity'],
        },
        {
            id: 'faq-3',
            question: 'What happens if I hit a budget limit?',
            answer: 'By default, we only verify. We do NOT shut off your API keys automatically unless you adhere to the "Hard Stop" policy in Enterprise settings.',
            tags: ['limits', 'enforcement', 'budget'],
        },
    ],

    shortcuts: [
        {
            label: 'Create Alert',
            url: '/alerts/new',
            description: 'Set up a new rule',
            icon: 'PlusCircle',
        },
        {
            label: 'Alert History',
            url: '/alerts/history',
            description: 'View triggered alerts',
            icon: 'List',
        },
    ],

    relatedFeatures: ['dashboard', 'integrations', 'billing'],
}
