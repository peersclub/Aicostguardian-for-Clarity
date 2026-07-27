import { Tutorial } from './types'

export const reportsTutorial: Tutorial = {
    id: 'reports',
    slug: 'reports',
    title: 'Reports & Exports',
    description: 'Generate deep dive analysis PDF/CSV reports for finance and engineering teams.',
    category: 'Analytics',
    icon: 'FileText',
    lastUpdated: '2026-01-05',

    steps: [
        {
            id: 'step-1',
            title: 'Generating a Report',
            content: `Create a snapshot of your data.
            
1. Go to **Reports**.
2. Select **Report Type**:
   - **Executive Summary**: High-level spend & savings.
   - **Cost Allocation**: Detailed breakdown by department/user.
   - **Technical Usage**: Latency, errors, and model performance.
3. Choose Date Range.
4. Click **Generate**.`,
            actionUrl: '/reports',
            actionLabel: 'Go to Reports',
        },
        {
            id: 'step-2',
            title: 'Scheduling Reports',
            content: `Don't pull data manually.
            
Set up **Scheduled Reports** to automatically email a PDF summary to your finance team every Monday morning or on the 1st of the month.`,
            tip: 'You can add multiple recipients, including external email addresses.',
        },
        {
            id: 'step-3',
            title: 'Exporting Raw Data',
            content: `Need to use Excel or Tableau?
            
Use the **CSV Export** feature to get row-level data of every API call, including timestamp, cost, tokens, and metadata.`,
        },
    ],

    faqs: [
        {
            id: 'faq-1',
            question: 'How far back can I generate reports?',
            answer: 'Pro plans have 1-year retention. Enterprise plans have unlimited retention.',
            tags: ['retention', 'history', 'limits'],
        },
        {
            id: 'faq-2',
            question: 'Can I white-label the PDF reports?',
            answer: 'Yes, Enterprise customers can upload their own logo and change the header color of the generated PDFs.',
            tags: ['customization', 'branding', 'enterprise'],
        },
    ],

    shortcuts: [
        {
            label: 'New Report',
            url: '/reports/new',
            description: 'Create analysis',
            icon: 'Plus',
        },
    ],

    relatedFeatures: ['dashboard', 'billing'],
}
