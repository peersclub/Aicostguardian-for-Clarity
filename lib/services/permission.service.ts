import prisma from '@/lib/prisma'
import { UserRole } from '@prisma/client'

// Define the standard set of permissions for Enum roles
const BASE_ROLE_PERMISSIONS: Record<UserRole, string[]> = {
    SUPER_ADMIN: ['*'], // specific logic needed or wildcards
    ADMIN: [
        'members:view', 'members:create', 'members:edit', 'members:delete',
        'billing:view', 'billing:edit',
        'api_keys:view', 'api_keys:create', 'api_keys:edit', 'api_keys:delete',
        'settings:view', 'settings:edit',
        'roles:view', 'roles:create', 'roles:edit', 'roles:delete'
    ],
    MANAGER: [
        'members:view', 'members:create', 'members:edit',
        'billing:view',
        'api_keys:view', 'api_keys:create',
        'settings:view'
    ],
    USER: [
        'members:view',
        'api_keys:view' // Only their own? Logic usually handled in service for "own" resources vs "all"
    ],
    VIEWER: [] // No base permissions (matches previous runtime behavior when key was absent)
}

export const ALL_PERMISSIONS = [
    { resource: 'members', actions: ['view', 'create', 'edit', 'delete'] },
    { resource: 'billing', actions: ['view', 'edit'] },
    { resource: 'api_keys', actions: ['view', 'create', 'edit', 'delete'] },
    { resource: 'settings', actions: ['view', 'edit'] },
    { resource: 'roles', actions: ['view', 'create', 'edit', 'delete'] },
]

export class PermissionService {
    /**
     * Get all permissions for a user (combining Enum role + Custom roles)
     */
    async getPermissions(userId: string): Promise<Set<string>> {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                roles: {
                    include: {
                        permissions: true
                    }
                }
            }
        })

        if (!user) return new Set()

        const permissions = new Set<string>()

        // 1. Add Enum Role Permissions
        const basePerms = BASE_ROLE_PERMISSIONS[user.role] || []
        basePerms.forEach(p => permissions.add(p))

        // 2. Add Custom Role Permissions
        user.roles.forEach(role => {
            role.permissions.forEach(perm => {
                permissions.add(`${perm.resource}:${perm.action}`)
            })
        })

        return permissions
    }

    /**
     * Check if a user has a specific permission
     */
    async hasPermission(userId: string, resource: string, action: string): Promise<boolean> {
        const permissions = await this.getPermissions(userId)

        // Check for wildcard super admin/owner
        if (permissions.has('*')) return true

        return permissions.has(`${resource}:${action}`)
    }

    /**
     * Seed default permissions into the Database so they are available for Custom Roles
     */
    async seedPermissions(organizationId: string) {
        for (const group of ALL_PERMISSIONS) {
            for (const action of group.actions) {
                await prisma.permission.upsert({
                    where: {
                        organizationId_resource_action: {
                            organizationId,
                            resource: group.resource,
                            action
                        }
                    },
                    create: {
                        organizationId,
                        resource: group.resource,
                        action
                    },
                    update: {} // Idempotent
                })
            }
        }
    }
}

export const permissionService = new PermissionService()
