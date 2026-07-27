import { Tutorial } from './types'

export const featureAccessTutorial: Tutorial = {
    id: 'feature-access',
    slug: 'feature-access',
    title: 'Feature Access Control',
    description: 'Granularly control which users or departments can access specific features like AIOptimise or Reports.',
    category: 'Organization',
    icon: 'Lock',
    lastUpdated: '2026-01-05',

    steps: [
        {
            id: 'step-1',
            title: 'Enabling/Disabling Features',
            content: `Turn features on or off globally.
            
1. Go to **Settings** → **Feature Management**.
2. Toggle the switch next to any feature module.
            
*Example: Disable "AIOptimise" if you don't want employees sending prompts to our assistant.*`,
            actionUrl: '/settings/features',
            actionLabel: 'Feature Settings',
        },
        {
            id: 'step-2',
            title: 'Access Policies',
            content: `Set who can see what.
            
Click on a feature name to configure its policy:
- **Everyone**: All active users.
- **Admin Only**: Only users with Admin system role.
- **Selected Roles**: Users with specific custom roles.
- **Selected Departments**: E.g., Enable "Billing" only for the Finance department.`,
        },
    ],

    faqs: [
        {
            id: 'faq-1',
            question: 'Can I beta test features with a small group?',
            answer: 'Yes! Create a "Beta Testers" custom role, assign it to specific users, and then restrict the new feature to only that role.',
            tags: ['beta', 'testing', 'rollout'],
        },
    ],

    shortcuts: [
        {
            label: 'Feature Toggles',
            url: '/settings/features',
            description: 'Manage availability',
            icon: 'Sliders',
        },
    ],

    relatedFeatures: ['role-management', 'departments'],
}
