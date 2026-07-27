'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Building2, Check, ArrowRight, Clock, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'

interface Organization {
    id: string
    name: string
    domain: string
    role: string
    isActive: boolean
    joinedAt: Date
    subscription: string
}

interface Invitation {
    id: string
    organization: {
        id: string
        name: string
        domain: string
    }
    role: string
    invitedBy: string
}

interface OrganizationSelectorProps {
    organizations: Organization[]
    pendingInvitations: Invitation[]
    currentOrgId: string | null
}

export function OrganizationSelector({ organizations, pendingInvitations, currentOrgId }: OrganizationSelectorProps) {
    const router = useRouter()
    const { toast } = useToast()
    const [loadingId, setLoadingId] = useState<string | null>(null)

    const handleSwitch = async (orgId: string) => {
        if (orgId === currentOrgId) {
            router.push('/dashboard')
            return
        }

        try {
            setLoadingId(orgId)
            const res = await fetch('/api/organization/switch', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ organizationId: orgId })
            })

            if (!res.ok) throw new Error('Failed to switch organization')

            toast({ title: 'Organization switched', description: 'Redirecting to dashboard...' })
            router.push('/dashboard')
            router.refresh()
        } catch (error) {
            console.error(error)
            toast({
                title: 'Error',
                description: 'Failed to switch organization',
                variant: 'destructive'
            })
            setLoadingId(null)
        }
    }

    const handleAcceptInvite = async (invitationId: string) => {
        try {
            setLoadingId(invitationId)
            const res = await fetch('/api/organization/pending-invitations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ invitationId })
            })

            if (!res.ok) throw new Error('Failed to accept invitation')

            toast({ title: 'Invitation accepted', description: 'Joining organization...' })
            router.push('/dashboard')
            router.refresh()
        } catch (error) {
            console.error(error)
            toast({
                title: 'Error',
                description: 'Failed to accept invitation',
                variant: 'destructive'
            })
            setLoadingId(null)
        }
    }

    return (
        <div className="space-y-6">
            <div className="space-y-3">
                {organizations.map((org) => (
                    <motion.div
                        key={org.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ scale: 1.01 }}
                        className={`
              relative p-4 rounded-xl border-2 cursor-pointer transition-all
              ${org.isActive
                                ? 'border-purple-500 bg-purple-50/50 dark:bg-purple-900/10'
                                : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-purple-200 dark:hover:border-purple-800'
                            }
            `}
                        onClick={() => handleSwitch(org.id)}
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className={`p-3 rounded-lg ${org.isActive ? 'bg-purple-100 dark:bg-purple-900/30' : 'bg-gray-100 dark:bg-gray-800'}`}>
                                    <Building2 className={`w-6 h-6 ${org.isActive ? 'text-purple-600 dark:text-purple-400' : 'text-gray-500'}`} />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                        {org.name}
                                        {org.isActive && (
                                            <span className="text-xs px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-full font-medium">
                                                Current
                                            </span>
                                        )}
                                    </h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        {org.domain} • {org.role.replace(/_/g, ' ')}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center">
                                {loadingId === org.id ? (
                                    <div className="w-5 h-5 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
                                ) : org.isActive ? (
                                    <Button variant="ghost" size="sm" className="text-purple-600 dark:text-purple-400">
                                        <Check className="w-4 h-4 mr-2" />
                                        Active
                                    </Button>
                                ) : (
                                    <ArrowRight className="w-5 h-5 text-gray-400" />
                                )}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {pendingInvitations.length > 0 && (
                <div className="mt-8">
                    <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wider">
                        Pending Invitations
                    </h4>
                    <div className="space-y-3">
                        {pendingInvitations.map((inv) => (
                            <motion.div
                                key={inv.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="p-4 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 rounded-lg bg-orange-100 dark:bg-orange-900/20">
                                            <Clock className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 dark:text-white">
                                                {inv.organization.name}
                                            </h3>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                Invited by {inv.invitedBy}
                                            </p>
                                        </div>
                                    </div>

                                    <Button
                                        onClick={() => handleAcceptInvite(inv.id)}
                                        disabled={loadingId === inv.id}
                                        className="bg-white text-gray-900 border border-gray-200 hover:bg-gray-50 dark:bg-gray-800 dark:text-white dark:border-gray-700"
                                    >
                                        {loadingId === inv.id ? (
                                            <div className="w-4 h-4 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <>
                                                Accept <Plus className="w-4 h-4 ml-2" />
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
