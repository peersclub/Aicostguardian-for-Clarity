import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import { redirect } from 'next/navigation'
import SummaryClient from './summary-client'

export const dynamic = 'force-dynamic'

export default async function SummaryPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/signin?callbackUrl=/summary')
  }

  return <SummaryClient initialSession={session} />
}