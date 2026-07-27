// Tutorial types for scalable feature documentation

export interface TutorialStep {
    id: string
    title: string
    content: string
    image?: string
    tip?: string
    actionUrl?: string
    actionLabel?: string
}

export interface FAQ {
    id: string
    question: string
    answer: string
    tags: string[]
}

export interface Shortcut {
    label: string
    url: string
    description: string
    icon?: string
}

export interface Tutorial {
    id: string
    slug: string
    title: string
    description: string
    category: string
    icon: string
    steps: TutorialStep[]
    faqs: FAQ[]
    shortcuts: Shortcut[]
    relatedFeatures?: string[]
    lastUpdated: string
}

export interface SupportTicket {
    name: string
    email: string
    subject: string
    message: string
    feature: string // Which tutorial page
    faqId?: string  // Which FAQ they were viewing
    priority: 'low' | 'medium' | 'high'
}
