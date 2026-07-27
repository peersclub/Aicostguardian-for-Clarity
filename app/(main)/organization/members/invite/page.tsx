import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import { redirect } from 'next/navigation'
import prisma from '@/lib/prisma'
import InviteClient from './invite-client'

export const dynamic = 'force-dynamic'

export const metadata = {
    title: 'Invite Members | Organization',
    description: 'Invite new members to your organization',
}

export default async function InviteMembersPage() {
    const session = await getServerSession(authOptions)

    if (!session) {
        redirect('/auth/signin?callbackUrl=/organization/members/invite')
    }

    const user = await prisma.user.findUnique({
        where: { email: session.user?.email || '' },
        include: {
            organization: true
        }
    })

    if (!user?.organization) {
        redirect('/dashboard')
    }

    // Only ADMIN, SUPER_ADMIN and MANAGER can invite
    if (!['SUPER_ADMIN', 'ADMIN', 'MANAGER'].includes(user.role)) {
        redirect('/organization/members')
    }

    return <InviteClient userRole={user.role} />
}
