import { Tutorial } from './types'

export const teamTutorial: Tutorial = {
    id: 'team',
    slug: 'team',
    title: 'Team Management',
    description: 'Invite members, manage access, and organize your workforce.',
    category: 'Organization',
    icon: 'Users',
    lastUpdated: '2026-01-05',

    steps: [
        {
            id: 'step-1',
            title: 'Inviting Members',
            content: `Grow your organization.
            
1. Go to **Organization** → **Members**.
2. Click **"Invite Member"**.
3. Enter one or more email addresses.
4. Select a starting Role (e.g., User or Manager).
5. Click **Send Invites**.
            
Invited users will receive an email with a secure link to join.`,
            actionUrl: '/organization/members',
            actionLabel: 'Manage Members',
        },
        {
            id: 'step-2',
            title: 'SSO (Single Sign-On)',
            content: `For Enterprise accounts, enable SSO.
            
We support Okta, Google Workspace, and Azure AD.
1. Go to **Settings** → **Security**.
2. Follow the configuration guide for your Identity Provider.
3. Enforce SSO login for all members.`,
        },
        {
            id: 'step-3',
            title: 'Offboarding',
            content: `When a member leaves:
            
1. Go to the **Members** list.
2. Click the **⋮** menu next to their name.
3. Select **Remove Member**.
            
Their access is revoked immediately. Their history and usage logs are preserved for audit purposes.`,
        },
    ],

    faqs: [
        {
            id: 'faq-1',
            question: 'Is there a limit to how many members I can add?',
            answer: 'It depends on your plan. Starter: 1 user. Pro: 5 users. Enterprise: Unlimited.',
            tags: ['limits', 'users', 'seats'],
        },
        {
            id: 'faq-2',
            question: 'Can I re-send an invitation?',
            answer: 'Yes. In the "Pending Invites" tab, click "Resend" next to any expired or missing invitation.',
            tags: ['invites', 'email', 'resend'],
        },
    ],

    shortcuts: [
        {
            label: 'Invite Team',
            url: '/organization/members/invite',
            description: 'Add new users',
            icon: 'UserPlus',
        },
    ],

    relatedFeatures: ['role-management', 'departments'],
}
