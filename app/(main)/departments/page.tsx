import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import { redirect } from 'next/navigation'
import prisma from '@/lib/prisma'
import DepartmentsClient from './departments-client'

export const dynamic = 'force-dynamic'

export const metadata = {
    title: 'Departments | AI Cost Guardian',
    description: 'Manage organization departments and spending',
}

export default async function DepartmentsPage() {
    const session = await getServerSession(authOptions)

    if (!session) {
        redirect('/auth/signin?callbackUrl=/departments')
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

    // Only Admin/Manager can view departments management
    if (!['SUPER_ADMIN', 'ADMIN', 'MANAGER'].includes(user.role)) {
        redirect('/dashboard')
    }

    return <DepartmentsClient />
}
