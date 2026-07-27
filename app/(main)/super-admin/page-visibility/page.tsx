import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import { redirect } from 'next/navigation'
import prisma from '@/lib/prisma'
import PageVisibilityClient from './page-visibility-client'

export const dynamic = 'force-dynamic'

export default async function PageVisibilityPage() {
    const session = await getServerSession(authOptions)

    if (!session) {
        redirect('/auth/signin?callbackUrl=/super-admin/page-visibility')
    }

    // Check if user is super admin
    const user = await prisma.user.findUnique({
        where: { email: session.user?.email || '' },
        select: { isSuperAdmin: true }
    })

    if (!user?.isSuperAdmin) {
        redirect('/dashboard')
    }

    return <PageVisibilityClient />
}
