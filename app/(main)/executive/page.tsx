import { Suspense } from 'react'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import { redirect } from 'next/navigation'
import ExecutiveDashboardClient from './executive-client'

// Force dynamic rendering since we use authentication
export const dynamic = 'force-dynamic'

function ExecutiveLoadingFallback() {
  return (
    <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-400">Loading executive dashboard...</p>
      </div>
    </div>
  )
}

export default async function ExecutivePage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/signin?callbackUrl=/executive')
  }

  return (
    <Suspense fallback={<ExecutiveLoadingFallback />}>
      <ExecutiveDashboardClient initialSession={session} />
    </Suspense>
  )
}