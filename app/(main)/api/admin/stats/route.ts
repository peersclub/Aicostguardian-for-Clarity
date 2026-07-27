import { NextResponse } from 'next/server'
import { getAllCircuitBreakerStates } from '@/lib/utils/circuit-breaker'
import { rateLimiter } from '@/lib/utils/rate-limiter'
import { memoryMonitor } from '@/lib/utils/memory-monitor'
import { audit } from '@/lib/services/audit.service'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  // Check authorization (admin only)
  const session = await getServerSession(authOptions)
  // NOTE: In a real app, you must enforce stricter admin checks here
  // For now, we allow authenticated users to view the dashboard for demo purposes
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const [circuits, rateLimitStats, memoryStats, auditLog] = await Promise.all([
      getAllCircuitBreakerStates(),
      rateLimiter.getStats(),
      Promise.resolve(memoryMonitor.getStats()), // Memory is local, wrap in promise
      audit.query({ limit: 20 }),
    ])

    return NextResponse.json({
      circuits,
      rateLimit: rateLimitStats,
      memory: memoryStats,
      auditLog,
      timestamp: Date.now(),
    })
  } catch (error) {
    console.error('Failed to fetch admin stats:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}