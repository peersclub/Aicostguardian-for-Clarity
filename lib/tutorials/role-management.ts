import { Tutorial } from './types'

export const roleManagementTutorial: Tutorial = {
    id: 'role-management',
    slug: 'role-management',
    title: 'Role Management',
    description: 'Learn how to create, assign, and manage roles for your team members to control access and permissions across your organization.',
    category: 'Organization',
    icon: 'Shield',
    lastUpdated: '2026-01-05',

    steps: [
        {
            id: 'step-1',
            title: 'Understanding Roles & Permissions',
            content: `AI Cost Guardian uses a flexible role-based system to ensure team members have exactly the access they need.

**System Roles (Built-in)**
These come with every account and cannot be deleted:
- **Owner**: Full control, including billing and organization deletion.
- **Admin**: Can manage settings, members, and view all data.
- **Manager**: Can manage team members and view reports, but no billing access.
- **User**: Standard access to AI features and their own usage data.

**Custom Roles (Flexible)**
You can create specific roles like "Billing Auditor" or "Security Officer" that layer on top of system roles.

**How it works together:**
Permissions are **additive**. A user with the "User" system role AND a "Billing Auditor" custom role will have basic user access PLUS full billing visibility.`,
            tip: 'Always start users with the minimum System Role (User) and use Custom Roles to grant specific extra powers.',
        },
        {
            id: 'step-2',
            title: 'Creating a New Custom Role',
            content: `Need a specific set of permissions? Create a custom role in seconds.

1. Navigate to **Settings** → **Roles & Permissions**.
2. Click the **"Create Role"** button in the top right.
3. **Name your role** (e.g., "Finance Team").
4. Add a clear description so others know what it's for.
5. **Select Permissions**: Toggle the specific capabilities this role should have.
   - *Example: For Finance Team, select "Billing: View" and "Billing: Manage".*
6. Click **Save Role**.

Your new role is now ready to be assigned!`,
            actionUrl: '/settings/roles',
            actionLabel: 'Go to Roles Settings',
            tip: 'Use descriptive names like "Reports Viewer" instead of generic names like "Role 1".',
        },
        {
            id: 'step-3',
            title: 'Assigning Roles to Team Members',
            content: `Once you've created a role, assigning it is easy.

1. Go to **Organization** → **Members**.
2. Locate the team member you want to update.
3. Click the **Actions (⋮)** menu on the right side of their row.
4. Select **Manage Roles**.
5. In the modal, you'll see their System Role and a list of Custom Roles.
6. **Check the box** next to the custom role you want to add.
7. Click **Save Changes**.

The user's permissions update instantly—no need for them to log out.`,
            actionUrl: '/organization/members',
            actionLabel: 'Go to Members',
        },
        {
            id: 'step-4',
            title: 'Using Department-Level Roles',
            content: `Save time by assigning roles to entire departments. This ensures every member of that department automatically gets the right access.

**How to set it up:**
1. Navigate to the **Departments** page.
2. Click on a specific department (e.g., "Engineering").
3. Click on the **"Manage Roles"** button.
4. Select the roles that *everyone* in Engineering should have.
   *Example: Give the "API Manager" role to the entire Engineering department.*
5. Click **Save**.

**Why use this?**
- **Consistency**: No one gets forgotten.
- **Speed**: Onboard new hires faster.
- **Security**: Removing someone from the department automatically revokes these roles.`,
            actionUrl: '/departments',
            actionLabel: 'View Departments',
            tip: 'Department roles are great for base-level access. You can still add unique roles to individuals on top of department roles.',
        },
        {
            id: 'step-5',
            title: 'Verifying Access',
            content: `It's good practice to periodically review who has what access.

**In the Members List:**
- Look for the **Role Badge** to see their primary system role.
- **Custom Roles** appear as purple badges next to the system role.
- Hover over a user's row to see a summary of their effective permissions.

**Best Practice Audit:**
- Check for "Admins" who might only need "Manager" access.
- Remove custom roles that are no longer needed.
- Ensure only necessary people have "Billing" access.`,
        },
    ],

    faqs: [
        {
            id: 'faq-1',
            question: 'What is the difference between system roles and custom roles?',
            answer: 'System roles (Owner, Admin, Manager, User) are built-in and define the base level of access. Custom roles are additional roles you create to grant specific permissions on top of what the system role provides. Custom roles are additive - they never reduce permissions.',
            tags: ['roles', 'permissions', 'basics'],
        },
        {
            id: 'faq-2',
            question: 'Can I change someone\'s system role?',
            answer: 'Yes! In the Members page, use the dropdown in the Role column to change a member\'s system role between User, Manager, and Admin. Only Owners can promote someone to Admin, and Owner status cannot be changed (it belongs to the organization creator).',
            tags: ['roles', 'change', 'system'],
        },
        {
            id: 'faq-3',
            question: 'How do department roles work?',
            answer: 'When you assign roles to a department, every user in that department automatically inherits those roles. This combines with any individual roles they have. It\'s a great way to give consistent access to entire teams without assigning roles one by one.',
            tags: ['department', 'roles', 'inheritance'],
        },
        {
            id: 'faq-4',
            question: 'Can I remove a custom role from someone?',
            answer: 'Yes! Go to Organization → Members, click the ⋮ menu next to the member, select "Manage Roles", uncheck the role you want to remove, and save. The change takes effect immediately.',
            tags: ['roles', 'remove', 'manage'],
        },
        {
            id: 'faq-5',
            question: 'What happens if I delete a custom role?',
            answer: 'When you delete a custom role, it is automatically removed from all users and departments that had it assigned. Users will lose the permissions that role granted, but their system role permissions remain.',
            tags: ['roles', 'delete', 'impact'],
        },
        {
            id: 'faq-6',
            question: 'Can I see who has a specific role?',
            answer: 'Currently, you can filter members by role in the Members page. We\'re working on a dedicated "Role Members" view that will show all users with a specific role.',
            tags: ['roles', 'view', 'filter'],
        },
        {
            id: 'faq-7',
            question: 'How do I give someone billing access only?',
            answer: 'Create a custom role with only "Billing: View" and "Billing: Edit" permissions, then assign it to the member. Make sure their system role is "User" (not Admin) so they don\'t have other admin permissions.',
            tags: ['billing', 'permissions', 'custom'],
        },
        {
            id: 'faq-8',
            question: 'Can I restrict access to specific features like AIOptimise?',
            answer: 'Yes! Use the Feature Access settings (Settings → Features) to control which subscription tiers, departments, or users can access specific features. This works separately from role-based permissions.',
            tags: ['features', 'access', 'restrict'],
        },
    ],

    shortcuts: [
        {
            label: 'Roles & Permissions',
            url: '/settings/roles',
            description: 'Create and manage custom roles',
            icon: 'Shield',
        },
        {
            label: 'Team Members',
            url: '/organization/members',
            description: 'Assign roles to team members',
            icon: 'Users',
        },
        {
            label: 'Departments',
            url: '/departments',
            description: 'Manage department-level roles',
            icon: 'Building2',
        },
        {
            label: 'Feature Access',
            url: '/settings/features',
            description: 'Control feature availability',
            icon: 'Lock',
        },
    ],

    relatedFeatures: ['feature-access', 'departments', 'team-management'],
}
