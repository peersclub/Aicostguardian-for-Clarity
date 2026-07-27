import { Tutorial } from './types'

export const billingTutorial: Tutorial = {
    id: 'billing',
    slug: 'billing',
    title: 'Billing & Subscription',
    description: 'Manage your AI Cost Guardian subscription, view invoices, and understand your usage tier.',
    category: 'Organization',
    icon: 'CreditCard',
    lastUpdated: '2026-01-05',

    steps: [
        {
            id: 'step-1',
            title: 'Subscription Plans',
            content: `Choose the plan that fits your scale:

- **Starter**: For individuals. Basic monitoring, 1 user.
- **Pro**: For teams. Advanced alerts, 5 users, export capabilities.
- **Enterprise**: Custom users, SSO, audit logs, dedicated support.

You can upgrade or downgrade at any time from the Billing page.`,
            actionUrl: '/billing',
            actionLabel: 'View Plans',
        },
        {
            id: 'step-2',
            title: 'Payment Methods',
            content: `We support major credit cards via Stripe.

1. Go to **Settings** → **Billing**.
2. Under "Payment Methods", click **Add New**.
3. Set a default card for automatic monthly processing.
4. Remove old cards to keep your account clean.`,
        },
        {
            id: 'step-3',
            title: 'Invoices & Receipts',
            content: `Need a receipt for expenses?

- Your billing history is listed at the bottom of the Billing page.
- Click the **Download PDF** icon next to any month to get a tax-compliant invoice.
- Invoices include your organization name and address (configurable in Settings).`,
        },
    ],

    faqs: [
        {
            id: 'faq-1',
            question: 'Does this bill replace my OpenAI/Anthropic bill?',
            answer: 'No. AI Cost Guardian is a separate subscription for the monitoring platform. You still pay your AI providers (OpenAI, Anthropic, etc.) directly for their API usage.',
            tags: ['separate', 'provider', 'cost'],
        },
        {
            id: 'faq-2',
            question: 'What happens if I exceed my plan limits?',
            answer: 'If you exceed usage limits (e.g., tracked spend limit), we will notify you. We offer a grace period before requiring a plan upgrade.',
            tags: ['limits', 'overage', 'upgrade'],
        },
        {
            id: 'faq-3',
            question: 'Can I pay via invoice/wire transfer?',
            answer: 'Yes, for Enterprise plans with annual contracts. Please contact sales to set this up.',
            tags: ['enterprise', 'payment', 'wire'],
        },
    ],

    shortcuts: [
        {
            label: 'Billing Overview',
            url: '/billing',
            description: 'View current plan and usage',
            icon: 'CreditCard',
        },
        {
            label: 'Invoices',
            url: '/billing/invoices',
            description: 'Download past invoices',
            icon: 'FileText',
        },
    ],

    relatedFeatures: ['dashboard', 'feature-access'],
}
