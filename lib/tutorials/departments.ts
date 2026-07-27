import { Tutorial } from './types'

export const departmentsTutorial: Tutorial = {
    id: 'departments',
    slug: 'departments',
    title: 'Department Management',
    description: 'Organize your users into departments for better cost tracking, budgeting, and role assignment.',
    category: 'Organization',
    icon: 'Building2',
    lastUpdated: '2026-01-05',

    steps: [
        {
            id: 'step-1',
            title: 'Creating Departments',
            content: `Mirror your company structure.
            
1. Go to **Departments**.
2. Click **"Create Department"**.
3. Enter Name (e.g., "Engineering") and optional Description.
4. Set a **Monthly Budget** (optional) to track spend against a target.`,
            actionUrl: '/departments',
            actionLabel: 'View Departments',
        },
        {
            id: 'step-2',
            title: 'Assigning Members',
            content: `Add users to departments to track their usage together.
            
- **Bulk Add**: Select multiple users in the Members list and choose "Assign Department".
- **Individual**: Edit a user's profile to change their department.`,
        },
        {
            id: 'step-3',
            title: 'Department Dashboards',
            content: `Each department gets its own view.
            
Click on a department name to see:
- Total spend vs Budget
- Top utilized models
- Most active members
- Department-specific alert history`,
        },
    ],

    faqs: [
        {
            id: 'faq-1',
            question: 'Can a user belong to multiple departments?',
            answer: 'Currently, a user can only belong to one primary department for cost attribution purposes. We are exploring cross-functional project tags for the future.',
            tags: ['attribution', 'multiple', 'user'],
        },
        {
            id: 'faq-2',
            question: 'Who can manage departments?',
            answer: 'Only Owners and Admins can create or delete departments. Department Managers (a custom role) can manage members within their assigned department.',
            tags: ['permissions', 'roles', 'manage'],
        },
    ],

    shortcuts: [
        {
            label: 'New Department',
            url: '/departments/new',
            description: 'Create a team',
            icon: 'Plus',
        },
    ],

    relatedFeatures: ['role-management', 'dashboard', 'team-management'],
}
