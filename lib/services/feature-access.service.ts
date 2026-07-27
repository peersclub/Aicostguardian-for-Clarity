import prisma from '@/lib/prisma'

// Define feature list with default configurations
export const FEATURES = {
    aioptimise: { name: 'AI Optimise', defaultMinTier: 'GROWTH' },
    analytics: { name: 'Analytics', defaultMinTier: 'STARTER' },
    departments: { name: 'Departments', defaultMinTier: 'GROWTH' },
    alerts: { name: 'Alert Rules', defaultMinTier: 'STARTER' },
    api_keys: { name: 'API Keys', defaultMinTier: 'FREE' },
    billing: { name: 'Billing', defaultMinTier: 'FREE' },
    superadmin: { name: 'Super Admin', defaultMinTier: 'ENTERPRISE' },
    exports: { name: 'Data Exports', defaultMinTier: 'GROWTH' },
    integrations: { name: 'Integrations', defaultMinTier: 'SCALE' },
} as const

export type FeatureKey = keyof typeof FEATURES

// Subscription tier hierarchy (higher index = higher tier)
const TIER_HIERARCHY = ['FREE', 'STARTER', 'GROWTH', 'SCALE', 'ENTERPRISE']

export interface FeatureAccessResult {
    allowed: boolean
    reason?: string
    upgradeRequired?: boolean
    minimumTier?: string
}

export class FeatureAccessService {
    /**
     * Check if a user can access a specific feature
     */
    async canAccess(userId: string, feature: string): Promise<FeatureAccessResult> {
        try {
            // Get user with organization and department info
            const user = await prisma.user.findUnique({
                where: { id: userId },
                include: {
                    organization: true,
                    department: true,
                    roles: true,
                }
            })

            if (!user) {
                return { allowed: false, reason: 'User not found' }
            }

            if (!user.organizationId || !user.organization) {
                return { allowed: false, reason: 'No organization found' }
            }

            // Super admins bypass all checks
            if (user.role === 'SUPER_ADMIN') {
                return { allowed: true }
            }

            // Get feature access rules for this organization
            const featureAccess = await prisma.featureAccess.findUnique({
                where: {
                    organizationId_feature: {
                        organizationId: user.organizationId,
                        feature
                    }
                }
            })

            // If no rules defined, use default tier requirements
            if (!featureAccess) {
                return this.checkDefaultAccess(user, feature)
            }

            // Check if feature is active
            if (!featureAccess.isActive) {
                return { allowed: false, reason: 'Feature is disabled' }
            }

            // Check if feature is public
            if (featureAccess.isPublic) {
                return { allowed: true }
            }

            // Check if user is blocked
            if (featureAccess.blockedUsers.includes(userId)) {
                return { allowed: false, reason: 'Access denied' }
            }

            // Check if user is explicitly allowed
            if (featureAccess.allowedUsers.length > 0 && featureAccess.allowedUsers.includes(userId)) {
                return { allowed: true }
            }

            // Check department restrictions
            if (user.departmentId) {
                if (featureAccess.blockedDepts.includes(user.departmentId)) {
                    return { allowed: false, reason: 'Department access denied' }
                }

                if (featureAccess.allowedDepts.length > 0 && !featureAccess.allowedDepts.includes(user.departmentId)) {
                    return { allowed: false, reason: 'Department not authorized' }
                }
            }

            // Check role restrictions
            if (featureAccess.allowedRoles.length > 0 && !featureAccess.allowedRoles.includes(user.role)) {
                return { allowed: false, reason: 'Role not authorized' }
            }

            // Check subscription tier
            const orgTier = user.organization.subscription
            const minTier = featureAccess.minimumTier || featureAccess.paymentMinTier

            if (minTier) {
                const tierCheck = this.checkTierLevel(orgTier, minTier)
                if (!tierCheck.allowed) {
                    return {
                        allowed: false,
                        reason: `Requires ${minTier} plan or higher`,
                        upgradeRequired: true,
                        minimumTier: minTier
                    }
                }
            }

            // Check payment requirement
            if (featureAccess.requiresPayment && orgTier === 'FREE') {
                return {
                    allowed: false,
                    reason: 'Paid subscription required',
                    upgradeRequired: true,
                    minimumTier: featureAccess.paymentMinTier || 'STARTER'
                }
            }

            return { allowed: true }
        } catch (error) {
            console.error('Error checking feature access:', error)
            return { allowed: false, reason: 'Error checking access' }
        }
    }

    /**
     * Check default access based on feature's default tier requirement
     */
    private async checkDefaultAccess(user: any, feature: string): Promise<FeatureAccessResult> {
        const featureConfig = FEATURES[feature as FeatureKey]

        if (!featureConfig) {
            // Unknown feature - deny by default
            return { allowed: false, reason: 'Unknown feature' }
        }

        const orgTier = user.organization.subscription
        const minTier = featureConfig.defaultMinTier

        return this.checkTierLevel(orgTier, minTier)
    }

    /**
     * Check if organization tier meets minimum requirement
     */
    checkTierLevel(currentTier: string, requiredTier: string): FeatureAccessResult {
        const currentIndex = TIER_HIERARCHY.indexOf(currentTier)
        const requiredIndex = TIER_HIERARCHY.indexOf(requiredTier)

        if (currentIndex === -1 || requiredIndex === -1) {
            return { allowed: false, reason: 'Invalid tier' }
        }

        if (currentIndex >= requiredIndex) {
            return { allowed: true }
        }

        return {
            allowed: false,
            reason: `Requires ${requiredTier} plan or higher`,
            upgradeRequired: true,
            minimumTier: requiredTier
        }
    }

    /**
     * Get all accessible features for a user
     */
    async getAccessibleFeatures(userId: string): Promise<string[]> {
        const accessible: string[] = []

        for (const feature of Object.keys(FEATURES)) {
            const access = await this.canAccess(userId, feature)
            if (access.allowed) {
                accessible.push(feature)
            }
        }

        return accessible
    }

    /**
     * Seed default feature access rules for an organization
     */
    async seedFeatureAccess(organizationId: string): Promise<void> {
        for (const [feature, config] of Object.entries(FEATURES)) {
            await prisma.featureAccess.upsert({
                where: {
                    organizationId_feature: {
                        organizationId,
                        feature
                    }
                },
                create: {
                    organizationId,
                    feature,
                    description: config.name,
                    minimumTier: config.defaultMinTier,
                    isActive: true,
                    isPublic: false,
                },
                update: {} // Don't overwrite existing settings
            })
        }
    }
}

export const featureAccessService = new FeatureAccessService()
