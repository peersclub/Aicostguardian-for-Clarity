import {
    LayoutDashboard,
    Calculator,
    Users,
    Settings,
    CreditCard,
    FileText,
    BarChart3,
    Shield,
    Zap,
    Globe,
    Target,
    Building2,
    Layers,
    DollarSign,
    BookOpen,
    Sparkles,
    Key,
    Activity,
    Bell,
    Award,
    Code2,
    Wrench,
    Brain,
    AlertTriangle
} from 'lucide-react'

export interface NavItem {
    label: string
    href: string
    icon: React.ElementType
    badge?: string
    children?: NavItem[]
    visibility: 'all' | 'auth' | 'visitor'
}

export const visitorNavItems: NavItem[] = [
    {
        label: 'Products',
        href: '#',
        icon: Layers,
        visibility: 'visitor',
        children: [
            { label: 'AiOptimise Chat', href: '/aioptimise', icon: Sparkles, badge: 'Latest', visibility: 'all' },
            { label: 'Cost Calculator', href: '/ai-cost-calculator', icon: Calculator, visibility: 'all' },
            { label: 'AI Models', href: '/models', icon: Brain, visibility: 'all' },
            { label: 'Integrations', href: '/integrations', icon: Globe, visibility: 'all' }
        ]
    },
    {
        label: 'Solutions',
        href: '#',
        icon: Target,
        visibility: 'visitor',
        children: [
            { label: 'For Startups', href: '/startups', icon: Zap, visibility: 'all' },
            { label: 'For Enterprise', href: '/enterprise', icon: Building2, visibility: 'all' },
            { label: 'For Agencies', href: '/agencies', icon: Users, visibility: 'all' },
            { label: 'For Developers', href: '/solutions/developers', icon: FileText, visibility: 'all' }
        ]
    },
    {
        label: 'Pricing',
        href: '/pricing',
        icon: DollarSign,
        visibility: 'visitor'
    },
    {
        label: 'Docs',
        href: '/docs',
        icon: BookOpen,
        visibility: 'visitor'
    }
]

export const getAuthenticatedNavItems = (isAdmin: boolean): NavItem[] => [
    {
        label: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
        badge: 'Live',
        visibility: 'auth',
        children: [
            { label: 'Overview', href: '/dashboard', icon: LayoutDashboard, visibility: 'auth' },
            { label: 'Executive Center', href: '/executive', icon: Award, badge: 'Executive', visibility: 'auth' },
            { label: 'Predictive Analytics', href: '/analytics', icon: Brain, badge: 'AI', visibility: 'auth' },
            { label: 'Usage & Analytics', href: '/usage', icon: BarChart3, visibility: 'auth' },
            { label: 'Model Optimization', href: '/optimization', icon: Zap, badge: 'Pro', visibility: 'auth' },
            { label: 'Monitoring', href: '/monitoring/dashboard', icon: Activity, visibility: 'auth' },
            { label: 'Alerts', href: '/alerts', icon: AlertTriangle, visibility: 'auth' }
        ]
    },
    {
        label: 'Tools',
        href: '#',
        icon: Wrench,
        visibility: 'auth',
        children: [
            { label: 'AiOptimise', href: '/aioptimise', icon: Sparkles, badge: 'Pro', visibility: 'auth' },
            { label: 'Code Mode', href: '/code-mode', icon: Code2, badge: 'New', visibility: 'auth' },
            { label: 'Cost Calculator', href: '/ai-cost-calculator', icon: Calculator, visibility: 'auth' }
        ]
    },
    // Add Organization link for admins
    ...(isAdmin ? [{
        label: 'Organization',
        href: '/organization',
        icon: Building2,
        visibility: 'auth' as const,
        children: [
            { label: 'Overview', href: '/organization', icon: Building2, visibility: 'auth' as const },
            { label: 'Team Members', href: '/organization/members', icon: Users, visibility: 'auth' as const },
            { label: 'Permissions', href: '/organization/permissions', icon: Shield, visibility: 'auth' as const },
            { label: 'Usage Limits', href: '/organization/usage-limits', icon: Activity, visibility: 'auth' as const }
        ]
    }] : []),
    {
        label: 'Settings',
        href: '/settings',
        icon: Settings,
        visibility: 'auth',
        children: [
            { label: 'General Settings', href: '/settings', icon: Settings, visibility: 'auth' },
            { label: 'API Keys', href: '/settings/api-keys', icon: Key, badge: 'New', visibility: 'auth' },
            { label: 'Code Mode', href: '/settings/code-mode', icon: Code2, badge: 'New', visibility: 'auth' },
            { label: 'Notifications', href: '/notifications/settings', icon: Bell, visibility: 'auth' },
            { label: 'Team Members', href: '/organization/members', icon: Users, visibility: 'auth' },
            { label: 'Permissions', href: '/organization/permissions', icon: Shield, visibility: 'auth' },
            { label: 'Usage Limits', href: '/organization/usage-limits', icon: CreditCard, visibility: 'auth' },
            { label: 'Billing', href: '/billing', icon: CreditCard, visibility: 'auth' }
        ]
    }
]
