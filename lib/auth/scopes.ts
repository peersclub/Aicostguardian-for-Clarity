
export const AVAILABLE_SCOPES = [
    {
        id: 'read:user',
        label: 'Read User Profile',
        description: 'Access your basic profile information (name, email, avatar).',
    },
    {
        id: 'read:usage',
        label: 'Read Usage Data',
        description: 'View your organization\'s AI usage statistics and costs.',
    },
    {
        id: 'write:settings',
        label: 'Modify Settings',
        description: 'Change your organization\'s settings and configurations.',
    },
    {
        id: 'read:integrations',
        label: 'Read Integrations',
        description: 'View the list of integrations installed in your organization.',
    },
    {
        id: 'offline_access',
        label: 'Offline Access',
        description: 'Access your data even when you are not currently using the app (via refresh token).',
    },
    {
        id: 'ai:chat',
        label: 'AI Chat',
        description: 'Send messages to AI models on your behalf.',
    },
] as const;

export type ScopeId = typeof AVAILABLE_SCOPES[number]['id'];

export function getScopeDetails(scopeId: string) {
    return AVAILABLE_SCOPES.find((s) => s.id === scopeId);
}

export function validateScopes(scopes: string[]): boolean {
    return scopes.every((scope) => AVAILABLE_SCOPES.some((s) => s.id === scope));
}
