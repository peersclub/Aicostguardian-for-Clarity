import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { OrganizationSelector } from './organization-selector'

export const dynamic = 'force-dynamic'

export default async function SelectOrganizationPage() {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
        redirect('/auth/signin')
    }

    // Fetch user to get current organization
    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: { organization: true }
    })

    if (!user) {
        redirect('/auth/signin')
    }

    // Fetch all accepted invitations (Memberships)
    const memberships = await prisma.invitation.findMany({
        where: {
            email: session.user.email,
            acceptedAt: { not: null }
        },
        include: {
            organization: true
        },
        orderBy: { acceptedAt: 'desc' }
    })

    // Combine into a unique list
    // Note: user.organization is the "Active" one.
    // The invitations list might assume "access" to others.

    const allOrgs = new Map();

    // Add current org first
    if (user.organization) {
        allOrgs.set(user.organization.id, {
            ...user.organization,
            role: user.role,
            isActive: true,
            joinedAt: user.createdAt
        })
    }

    // Add memberships
    memberships.forEach(m => {
        if (!allOrgs.has(m.organizationId)) {
            allOrgs.set(m.organizationId, {
                ...m.organization,
                role: m.role,
                isActive: m.organizationId === user.organizationId,
                joinedAt: m.acceptedAt
            })
        }
    })

    // Also fetch PENDING invitations
    const pendingInvitations = await prisma.invitation.findMany({
        where: {
            email: session.user.email,
            acceptedAt: null,
            expiresAt: { gt: new Date() }
        },
        include: {
            organization: true
        },
        orderBy: { createdAt: 'desc' }
    })

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-black/95 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">
                    Select Organization
                </h2>
                <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
                    Choose the organization you want to access
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
                <OrganizationSelector
                    organizations={Array.from(allOrgs.values())}
                    pendingInvitations={pendingInvitations}
                    currentOrgId={user.organizationId}
                />
            </div>
        </div>
    )
}
