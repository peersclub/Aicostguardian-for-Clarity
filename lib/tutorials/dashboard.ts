import { Tutorial } from './types'

export const dashboardTutorial: Tutorial = {
    id: 'dashboard',
    slug: 'dashboard',
    title: 'Dashboard',
    description: 'Learn how to use the AI Cost Guardian dashboard to monitor spending, track usage, and get actionable insights for your AI operations.',
    category: 'Getting Started',
    icon: 'LayoutDashboard',
    lastUpdated: '2026-01-05',

    steps: [
        {
            id: 'step-1',
            title: 'Dashboard Overview',
            content: `Your command center for AI operations. The main dashboard gives you an instant pulse on your organization:

**Top-Level Metrics**
- **Total Spend**: Real-time tracking of AI costs across all providers this month.
- **Projected Spend**: AI-driven forecast of your end-of-month bill.
- **Active Users**: How many team members are currently using AI tools.
- **Requests**: Total number of API calls made.

**Visual Charts**
- **Daily Spend**: Bar chart showing cost trends day-by-day.
- **Provider Breakdown**: Pie chart showing who gets your budget (OpenAI vs Anthropic vs Google).`,
            tip: 'Click on any metric card to jump instantly to the detailed report for that metric.',
            actionUrl: '/dashboard',
            actionLabel: 'Open Dashboard',
        },
        {
            id: 'step-2',
            title: 'Analyzing Usage Details',
            content: `Want to know exactly where the money is going? The **Usage Tab** is your forensic tool.

**Key Data Points:**
- **By Model**: See if you're spending more on expensive models (like GPT-4) vs cost-effective ones (like Claude Haiku).
- **By Team Member**: Identify power users or teams needing more budget.
- **By Time**: Spot usage spikes—did something run wild on Tuesday?

**Data Tables:**
Below the charts, you'll find a detailed itemized log of every request, including:
- Timestamp
- User
- Model Used
- Tokens (Input/Output)
- Calculated Cost`,
            actionUrl: '/dashboard?tab=usage',
            actionLabel: 'View Usage Details',
        },
        {
            id: 'step-3',
            title: 'Using Smart Filters',
            content: `Don't drown in data. Use filters to answer specific questions.

**Controls at the top:**
- **Date Range**: "Last 30 Days", "This Month", or pick custom dates.
- **Provider**: Filter to see only "Anthropic" usage to verify credits.
- **Department**: (Enterprise only) See how Engineering compares to Marketing.

**Pro Tip:**
Combining filters is powerful.
*Example: "Show me **GPT-4** usage by **Marketing** over the **Last 7 Days**."*`,
            tip: 'Use keyboard shortcut "F" to quickly focus the search/filter bar.',
        },
        {
            id: 'step-4',
            title: 'Acting on Insights',
            content: `The **Business Insights Panel** doesn't just show data—it tells you what to *do* with it.

AI Cost Guardian continuously analyzes your traffic patterns to find savings:

**Types of Insights:**
- **Anomaly Detection**: "Unusual spike in usage at 3 AM."
- **Model Optimization**: "90% of your prompts are simple. Switch to a smaller model to save $500/mo."
- **Redundant Keys**: "You have unused API keys that should be rotated."

Clicking an insight will often take you directly to the settings page to fix it.`,
            actionUrl: '/dashboard?tab=insights',
            actionLabel: 'View Insights',
        },
        {
            id: 'step-5',
            title: 'Keeping Data in Sync',
            content: `We track everything in real-time, but sometimes you need to be sure.

**Auto-Sync**:
By default, we pull fresh data from API providers every 10 minutes.

**Manual Sync**:
Need to see that last request right now?
1. Look for the **"Sync Now"** button in the top right.
2. Click it to force a fresh data pull.
3. Wait for the green "Data Updated" toast notification.

**Status Indicators**:
- 🟢 **Live**: Data is current.
- 🟡 **Syncing**: Data is being retrieved.
- 🔴 **Error**: Check your API keys if you see this.`,
            tip: 'If data looks missing, first check if your API Keys are active in Settings.',
        },
    ],

    faqs: [
        {
            id: 'faq-1',
            question: 'How often is dashboard data updated?',
            answer: 'Dashboard data refreshes automatically every 5 minutes. You can also click the "Sync" button to force an immediate refresh. Usage data is tracked in real-time as API requests are made through your configured API keys.',
            tags: ['data', 'refresh', 'sync'],
        },
        {
            id: 'faq-2',
            question: 'Why is my spending showing $0.00?',
            answer: 'If you see zero spending, check: (1) API keys are correctly configured in Settings → API Keys, (2) You\'ve made API requests through the tracked keys, (3) The date range includes the period when requests were made. New accounts may take a few minutes to start tracking.',
            tags: ['spending', 'zero', 'troubleshoot'],
        },
        {
            id: 'faq-3',
            question: 'Can I export dashboard data?',
            answer: 'Yes! Click the export icon (download button) on any chart or table to export data as CSV. For comprehensive reports, use the Reports page which offers PDF exports with customizable date ranges and filters.',
            tags: ['export', 'csv', 'reports'],
        },
        {
            id: 'faq-4',
            question: 'How are cost savings calculated?',
            answer: 'Cost savings are calculated by comparing your optimized usage (with caching, model routing, etc.) against what you would have spent without optimization. The formula: Savings = (Baseline Cost) - (Actual Cost). Baseline assumes all requests use the default/most expensive model.',
            tags: ['savings', 'calculation', 'optimization'],
        },
        {
            id: 'faq-5',
            question: 'What do the CO₂ and energy metrics mean?',
            answer: 'AI models consume significant computing resources. We estimate environmental impact based on: (1) Token count and model size, (2) Data center location and energy mix, (3) Average GPU power consumption. This helps organizations track and reduce their AI carbon footprint.',
            tags: ['co2', 'energy', 'environmental'],
        },
        {
            id: 'faq-6',
            question: 'Can I customize which metrics appear on my dashboard?',
            answer: 'Currently, the dashboard layout is fixed to show the most important metrics. We\'re developing a customizable dashboard feature that will let you pin your preferred metrics and rearrange cards. Coming soon in a future update!',
            tags: ['customize', 'layout', 'metrics'],
        },
        {
            id: 'faq-7',
            question: 'How do I set up spending alerts?',
            answer: 'Go to the Alerts page to create spending alerts. You can set thresholds like "Alert me when daily spending exceeds $100" or "Notify when usage spikes 50% above average". Alerts can be sent via email, Slack, or in-app notifications.',
            tags: ['alerts', 'notifications', 'spending'],
        },
        {
            id: 'faq-8',
            question: 'Why do I see different numbers than my provider\'s billing?',
            answer: 'Small discrepancies are normal due to: (1) Timing differences in data sync, (2) Rounding in token calculations, (3) Prices updating at different intervals. For exact billing, always refer to your provider\'s official invoice. Our tracking is for monitoring and optimization purposes.',
            tags: ['billing', 'discrepancy', 'accuracy'],
        },
    ],

    shortcuts: [
        {
            label: 'Dashboard',
            url: '/dashboard',
            description: 'Main dashboard view',
            icon: 'LayoutDashboard',
        },
        {
            label: 'Usage Analytics',
            url: '/dashboard?tab=usage',
            description: 'Detailed usage metrics',
            icon: 'BarChart3',
        },
        {
            label: 'API Keys',
            url: '/settings/api-keys',
            description: 'Configure provider API keys',
            icon: 'Key',
        },
        {
            label: 'Alerts',
            url: '/alerts',
            description: 'Set up spending alerts',
            icon: 'Bell',
        },
        {
            label: 'Reports',
            url: '/reports',
            description: 'Generate detailed reports',
            icon: 'FileText',
        },
    ],

    relatedFeatures: ['analytics', 'alerts', 'api-keys'],
}
