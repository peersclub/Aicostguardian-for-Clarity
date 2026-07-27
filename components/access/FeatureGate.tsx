'use client'

import { useState, useEffect, ReactNode } from 'react'
import { useSession } from 'next-auth/react'
import { Loader2, Lock, ArrowRight, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

interface FeatureGateProps {
    feature: string
    children: ReactNode
    fallback?: ReactNode
    showUpgrade?: boolean
}

interface FeatureAccessResult {
    allowed: boolean
    reason?: string
    upgradeRequired?: boolean
    minimumTier?: string
}

/**
 * FeatureGate - Wrap content that requires feature access
 * 
 * Usage:
 * <FeatureGate feature="aioptimise">
 *   <AIOptimiseApp />
 * </FeatureGate>
 */
export function FeatureGate({
    feature,
    children,
    fallback,
    showUpgrade = true
}: FeatureGateProps) {
    const { data: session, status } = useSession()
    const [loading, setLoading] = useState(true)
    const [access, setAccess] = useState<FeatureAccessResult | null>(null)

    useEffect(() => {
        if (status === 'loading') return

        if (!session) {
            setAccess({ allowed: false, reason: 'Not authenticated' })
            setLoading(false)
            return
        }

        checkAccess()
    }, [session, status, feature])

    const checkAccess = async () => {
        try {
            const res = await fetch(`/api/feature-access?feature=${encodeURIComponent(feature)}`)
            const data = await res.json()
            setAccess(data)
        } catch (error) {
            console.error('Failed to check feature access:', error)
            setAccess({ allowed: false, reason: 'Error checking access' })
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[200px]">
                <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            </div>
        )
    }

    if (access?.allowed) {
        return <>{children}</>
    }

    // If custom fallback provided, use it
    if (fallback) {
        return <>{fallback}</>
    }

    // Default upgrade prompt
    if (showUpgrade && access?.upgradeRequired) {
        return <UpgradePrompt feature={feature} minimumTier={access.minimumTier} />
    }

    // Default access denied
    return (
        <AccessDenied reason={access?.reason || 'Access denied'} />
    )
}

/**
 * UpgradePrompt - Shown when feature requires higher subscription tier
 */
function UpgradePrompt({ feature, minimumTier }: { feature: string; minimumTier?: string }) {
    return (
        <div className="flex items-center justify-center min-h-[400px] bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8">
            <div className="max-w-md text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Sparkles className="w-8 h-8 text-white" />
                </div>

                <h2 className="text-2xl font-bold text-white mb-3">
                    Unlock {feature.charAt(0).toUpperCase() + feature.slice(1)}
                </h2>

                <p className="text-gray-400 mb-6">
                    This feature is available on the {minimumTier || 'premium'} plan and above.
                    Upgrade your subscription to access this and more powerful features.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button asChild className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700">
                        <Link href="/billing?upgrade=true">
                            Upgrade Now
                            <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </Button>
                    <Button variant="outline" asChild className="border-gray-700 text-gray-300 hover:bg-gray-800">
                        <Link href="/billing">
                            View Plans
                        </Link>
                    </Button>
                </div>
            </div>
        </div>
    )
}

/**
 * AccessDenied - Generic access denied message
 */
function AccessDenied({ reason }: { reason: string }) {
    return (
        <div className="flex items-center justify-center min-h-[300px] bg-gray-900/50 rounded-xl p-8">
            <div className="text-center">
                <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Lock className="w-6 h-6 text-red-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">Access Denied</h3>
                <p className="text-gray-400 text-sm">{reason}</p>
            </div>
        </div>
    )
}

/**
 * Hook to check feature access
 */
export function useFeatureAccess(feature: string) {
    const { data: session, status } = useSession()
    const [loading, setLoading] = useState(true)
    const [access, setAccess] = useState<FeatureAccessResult | null>(null)

    useEffect(() => {
        if (status === 'loading') return

        if (!session) {
            setAccess({ allowed: false, reason: 'Not authenticated' })
            setLoading(false)
            return
        }

        checkAccess()
    }, [session, status, feature])

    const checkAccess = async () => {
        try {
            const res = await fetch(`/api/feature-access?feature=${encodeURIComponent(feature)}`)
            const data = await res.json()
            setAccess(data)
        } catch (error) {
            setAccess({ allowed: false, reason: 'Error checking access' })
        } finally {
            setLoading(false)
        }
    }

    return { loading, access, refetch: checkAccess }
}
