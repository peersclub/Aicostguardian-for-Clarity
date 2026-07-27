'use client'

import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import AIOptimiseClient from './client-enhanced'
import KeyErrorBoundary from '@/components/api-keys/KeyErrorBoundary'

export default function AIOptimisePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [userData, setUserData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin?callbackUrl=/aioptimise')
    } else if (status === 'authenticated' && session?.user?.email) {
      // Fetch user data client-side
      fetch('/api/user/profile')
        .then(res => {
          if (!res.ok) {
            throw new Error(`API error: ${res.status}`)
          }
          return res.json()
        })
        .then(data => {
          if (data.error) {
            console.error('API returned error:', data.error)
            setLoading(false)
            return
          }
          setUserData(data)
          setLoading(false)
        })
        .catch(err => {
          console.error('Error fetching user data:', err)
          // Still proceed with just session data
          setLoading(false)
        })
    }
  }, [status, session, router])

  if (status === 'loading' || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-0">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent mx-auto" />
          <p className="text-secondary">Loading AiOptimise...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  // Don't render until we have valid user data with ID
  const userId = userData?.id || (session.user as any)?.id

  if (!userId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-0">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent mx-auto" />
          <p className="text-secondary">Loading user profile...</p>
        </div>
      </div>
    )
  }

  // Get thread ID from URL parameter if present
  const threadId = searchParams.get('thread')

  return (
    <KeyErrorBoundary>
      <AIOptimiseClient
        user={{
          id: userId,
          name: session.user.name || '',
          email: session.user.email || '',
          image: session.user.image || '',
          hasApiKeys: userData?.hasApiKeys || false,
          subscription: userData?.subscription || 'FREE',
        }}
        limits={{
          dailyUsed: userData?.limits?.dailyUsed || 0,
          dailyLimit: userData?.limits?.dailyLimit || 100,
          monthlyUsed: userData?.limits?.monthlyUsed || 0,
          monthlyLimit: userData?.limits?.monthlyLimit || 3000,
        }}
        initialThreadId={threadId || undefined}
      />
    </KeyErrorBoundary>
  )
}