'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Building2, Check, ChevronRight, Loader2, Star, Users } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from '@/components/ui/use-toast'

interface OrganizationMembership {
    id: string
    organizationId: string
    role: string
    joinedAt: string
    organization: {
        id: string
        name: string
        domain: string
    }
}

export default function OrganizationSwitchPage() {
    const { data: session, status, update: updateSession } = useSession()
    const router = useRouter()
    const [memberships, setMemberships] = useState<OrganizationMembership[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [switching, setSwitching] = useState<string | null>(null)
    const [currentOrgId, setCurrentOrgId] = useState<string | null>(null)

    useEffect(() => {
        if (status === 'loading') return

        if (status === 'unauthenticated') {
            router.push('/signin')
            return
        }

        if (session) {
            fetchMemberships()
        }
    }, [session, status])

    const fetchMemberships = async () => {
        try {
            setIsLoading(true)
            const response = await fetch('/api/organization/switch')
            if (response.ok) {
                const data = await response.json()
                setMemberships(data.memberships || [])
                setCurrentOrgId(data.currentOrganizationId)
            } else {
                console.error('Failed to fetch memberships')
                toast({
                    title: 'Error',
                    description: 'Failed to load organizations',
                    variant: 'destructive'
                })
            }
        } catch (error) {
            console.error('Error fetching memberships:', error)
        } finally {
            setIsLoading(false)
        }
    }

    const handleSwitchOrganization = async (organizationId: string) => {
        if (organizationId === currentOrgId) {
            router.push('/dashboard')
            return
        }

        try {
            setSwitching(organizationId)
            const response = await fetch('/api/organization/switch', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ organizationId })
            })

            if (response.ok) {
                // Update the session to reflect the new org
                await updateSession()
                toast({
                    title: 'Organization Switched',
                    description: 'You are now viewing a different organization'
                })
                // Redirect to dashboard
                router.push('/dashboard')
                router.refresh()
            } else {
                const error = await response.json()
                toast({
                    title: 'Error',
                    description: error.error || 'Failed to switch organization',
                    variant: 'destructive'
                })
            }
        } catch (error) {
            console.error('Error switching organization:', error)
            toast({
                title: 'Error',
                description: 'Failed to switch organization',
                variant: 'destructive'
            })
        } finally {
            setSwitching(null)
        }
    }

    const getRoleBadgeColor = (role: string) => {
        switch (role) {
            case 'SUPER_ADMIN':
            case 'OWNER':
                return 'bg-purple-500/20 text-purple-400 border-purple-500/30'
            case 'ADMIN':
                return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
            case 'MANAGER':
                return 'bg-green-500/20 text-green-400 border-green-500/30'
            default:
                return 'bg-gray-500/20 text-gray-400 border-gray-500/30'
        }
    }

    return (
        <div className="min-h-screen bg-white dark:bg-black relative overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-100/30 via-white to-purple-100/30 dark:from-indigo-900/20 dark:via-black dark:to-purple-900/20" />
                <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 dark:bg-indigo-600/10 rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/5 dark:bg-purple-600/10 rounded-full blur-3xl animate-pulse delay-1000" />
            </div>

            <div className="relative z-10 min-h-screen flex items-center justify-center py-12 px-4">
                <div className="max-w-2xl w-full">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-8"
                    >
                        <div className="inline-flex items-center justify-center p-3 bg-indigo-500/20 rounded-2xl mb-4">
                            <Building2 className="w-8 h-8 text-indigo-500" />
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                            Switch Organization
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400">
                            Select an organization to view and manage
                        </p>
                    </motion.div>

                    {isLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                        </div>
                    ) : memberships.length === 0 ? (
                        <Card className="bg-white dark:bg-gray-900/50 border-gray-200 dark:border-gray-700">
                            <CardContent className="py-12 text-center">
                                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                    No Organizations Found
                                </h3>
                                <p className="text-gray-600 dark:text-gray-400 mb-6">
                                    You are not a member of any organization yet.
                                </p>
                                <Button
                                    onClick={() => router.push('/onboarding')}
                                    className="bg-indigo-600 hover:bg-indigo-700"
                                >
                                    Create Organization
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-4">
                            {memberships.map((membership, index) => (
                                <motion.div
                                    key={membership.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                >
                                    <Card
                                        className={`bg-white dark:bg-gray-900/50 border-2 transition-all cursor-pointer hover:shadow-lg ${membership.organizationId === currentOrgId
                                            ? 'border-indigo-500 dark:border-indigo-400'
                                            : 'border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-600'
                                            }`}
                                        onClick={() => handleSwitchOrganization(membership.organizationId)}
                                    >
                                        <CardContent className="p-6">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                                                        {membership.organization.name[0]}
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                                                {membership.organization.name}
                                                            </h3>
                                                            {membership.organizationId === currentOrgId && (
                                                                <Badge className="bg-indigo-500/20 text-indigo-400 border-indigo-500/30">
                                                                    <Star className="w-3 h-3 mr-1" />
                                                                    Current
                                                                </Badge>
                                                            )}
                                                        </div>
                                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                                            {membership.organization.domain}
                                                        </p>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <Badge className={getRoleBadgeColor(membership.role)}>
                                                                {membership.role.toLowerCase().replace('_', ' ')}
                                                            </Badge>
                                                            <span className="text-xs text-gray-400">
                                                                Joined {new Date(membership.joinedAt).toLocaleDateString()}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    {switching === membership.organizationId ? (
                                                        <Loader2 className="w-5 h-5 text-indigo-500 animate-spin" />
                                                    ) : membership.organizationId === currentOrgId ? (
                                                        <Check className="w-5 h-5 text-indigo-500" />
                                                    ) : (
                                                        <ChevronRight className="w-5 h-5 text-gray-400" />
                                                    )}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            ))}
                        </div>
                    )}

                    <div className="mt-8 text-center">
                        <Button
                            variant="ghost"
                            onClick={() => router.push('/dashboard')}
                            className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                        >
                            Back to Dashboard
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
