import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import { redirect } from 'next/navigation'
import GreenClient from './green-client'

export const dynamic = 'force-dynamic'

export default async function GreenPage() {
    const session = await getServerSession(authOptions)

    if (!session) {
        redirect('/auth/signin?callbackUrl=/green')
    }

    return <GreenClient initialSession={session} />
}
