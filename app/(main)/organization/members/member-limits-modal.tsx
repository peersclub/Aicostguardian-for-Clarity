'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { Loader2 } from 'lucide-react'

interface MemberLimitsModalProps {
    isOpen: boolean
    onClose: () => void
    memberId: string | null
    memberName: string
}

export function MemberLimitsModal({
    isOpen,
    onClose,
    memberId,
    memberName
}: MemberLimitsModalProps) {
    const { toast } = useToast()
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)

    const [dailyCostLimit, setDailyCostLimit] = useState('')
    const [monthlyCostLimit, setMonthlyCostLimit] = useState('')

    const [currentUsage, setCurrentUsage] = useState<any>(null)

    useEffect(() => {
        if (isOpen && memberId) {
            fetchLimits()
        } else {
            // Reset form
            setDailyCostLimit('')
            setMonthlyCostLimit('')
            setCurrentUsage(null)
        }
    }, [isOpen, memberId])

    const fetchLimits = async () => {
        try {
            setLoading(true)
            const res = await fetch(`/api/organization/members/${memberId}/limits`)
            const data = await res.json()

            if (!res.ok) throw new Error(data.error)

            if (data.limits) {
                setDailyCostLimit(data.limits.dailyCostLimit?.toString() || '')
                setMonthlyCostLimit(data.limits.monthlyCostLimit?.toString() || '')
            }

            if (data.usage) {
                setCurrentUsage(data.usage)
            }
        } catch (error) {
            console.error('Failed to fetch limits:', error)
            toast({
                title: 'Error',
                description: 'Failed to load member limits',
                variant: 'destructive'
            })
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async () => {
        try {
            setSaving(true)
            const res = await fetch(`/api/organization/members/${memberId}/limits`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    dailyCostLimit: dailyCostLimit,
                    monthlyCostLimit: monthlyCostLimit
                })
            })

            const data = await res.json()

            if (!res.ok) throw new Error(data.error)

            toast({
                title: 'Limits Updated',
                description: `Resource limits for ${memberName} have been updated.`
            })

            onClose()
        } catch (error) {
            console.error('Failed to update limits:', error)
            toast({
                title: 'Error',
                description: 'Failed to update member limits',
                variant: 'destructive'
            })
        } finally {
            setSaving(false)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px] bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
                <DialogHeader>
                    <DialogTitle>Resource Limits</DialogTitle>
                    <DialogDescription>
                        Set spending limits for {memberName}. Requests exceeding these limits will be blocked.
                    </DialogDescription>
                </DialogHeader>

                {loading ? (
                    <div className="flex justify-center py-8">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                    </div>
                ) : (
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="dailyLimit">Daily Cost Limit ($)</Label>
                            <Input
                                id="dailyLimit"
                                type="number"
                                step="0.01"
                                placeholder="e.g. 5.00"
                                value={dailyCostLimit}
                                onChange={(e) => setDailyCostLimit(e.target.value)}
                            />
                            {currentUsage && (
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Used today: ${currentUsage.dailyCost.toFixed(2)}
                                </p>
                            )}
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="monthlyLimit">Monthly Cost Limit ($)</Label>
                            <Input
                                id="monthlyLimit"
                                type="number"
                                step="0.01"
                                placeholder="e.g. 50.00"
                                value={monthlyCostLimit}
                                onChange={(e) => setMonthlyCostLimit(e.target.value)}
                            />
                            {currentUsage && (
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Used this month: ${currentUsage.monthlyCost.toFixed(2)}
                                </p>
                            )}
                        </div>

                        <div className="bg-yellow-50 dark:bg-yellow-900/10 p-3 rounded-md border border-yellow-200 dark:border-yellow-900/50">
                            <p className="text-xs text-yellow-800 dark:text-yellow-200">
                                💡 Use 0 or leave empty to remove a limit. Limits take effect immediately.
                            </p>
                        </div>
                    </div>
                )}

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={saving}>
                        Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={saving || loading} className="bg-blue-600 hover:bg-blue-700 text-white">
                        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
