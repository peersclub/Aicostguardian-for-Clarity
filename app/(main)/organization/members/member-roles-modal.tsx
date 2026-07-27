'use client'

import { useState, useEffect } from 'react'
import { Check, Loader2, Shield } from 'lucide-react'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { Badge } from '@/components/ui/badge'

interface Role {
    id: string
    name: string
}

interface MemberRolesModalProps {
    isOpen: boolean
    onClose: () => void
    memberId: string | null
    memberName: string
    currentRoles: Role[]
    onSuccess?: () => void
}

export function MemberRolesModal({
    isOpen,
    onClose,
    memberId,
    memberName,
    currentRoles,
    onSuccess
}: MemberRolesModalProps) {
    const { toast } = useToast()
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [availableRoles, setAvailableRoles] = useState<Role[]>([])
    const [selectedRoleIds, setSelectedRoleIds] = useState<Set<string>>(new Set())

    // Load available roles when modal opens
    useEffect(() => {
        if (isOpen) {
            fetchRoles()
            // Initialize selection
            setSelectedRoleIds(new Set(currentRoles.map(r => r.id)))
        }
    }, [isOpen, currentRoles])

    const fetchRoles = async () => {
        try {
            setLoading(true)
            const res = await fetch('/api/organization/roles')
            const data = await res.json()
            if (res.ok) {
                setAvailableRoles(data.roles)
            } else {
                throw new Error(data.error)
            }
        } catch (error) {
            console.error('Failed to fetch roles:', error)
            toast({
                title: 'Error',
                description: 'Failed to load roles',
                variant: 'destructive'
            })
        } finally {
            setLoading(false)
        }
    }

    const toggleRole = (roleId: string) => {
        const newSet = new Set(selectedRoleIds)
        if (newSet.has(roleId)) {
            newSet.delete(roleId)
        } else {
            newSet.add(roleId)
        }
        setSelectedRoleIds(newSet)
    }

    const handleSave = async () => {
        if (!memberId) return

        try {
            setSaving(true)
            const res = await fetch(`/api/organization/members/${memberId}/roles`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    roleIds: Array.from(selectedRoleIds)
                })
            })

            if (!res.ok) {
                const data = await res.json()
                throw new Error(data.error || 'Failed to update roles')
            }

            toast({
                title: 'Roles Updated',
                description: `Roles assigned to ${memberName} have been updated.`
            })

            onSuccess?.()
            onClose()
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to update roles',
                variant: 'destructive'
            })
        } finally {
            setSaving(false)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[425px] bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
                <DialogHeader>
                    <DialogTitle className="text-gray-900 dark:text-white flex items-center gap-2">
                        <Shield className="w-5 h-5 text-blue-500" />
                        Manage Roles
                    </DialogTitle>
                    <DialogDescription className="text-gray-600 dark:text-gray-400">
                        Assign custom roles to <strong>{memberName}</strong>.
                    </DialogDescription>
                </DialogHeader>

                <div className="py-4 space-y-4">
                    {loading ? (
                        <div className="flex justify-center p-4">
                            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {availableRoles.length === 0 ? (
                                <p className="text-sm text-gray-500 italic text-center">
                                    No custom roles defined. Go to Settings &gt; Roles to create one.
                                </p>
                            ) : (
                                availableRoles.map(role => (
                                    <div key={role.id} className="flex items-center space-x-2 border p-3 rounded-md border-gray-100 dark:border-gray-800">
                                        <Checkbox
                                            id={`role-${role.id}`}
                                            checked={selectedRoleIds.has(role.id)}
                                            onCheckedChange={() => toggleRole(role.id)}
                                        />
                                        <div className="grid gap-1.5 leading-none">
                                            <label
                                                htmlFor={`role-${role.id}`}
                                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-gray-900 dark:text-gray-100"
                                            >
                                                {role.name}
                                            </label>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={saving}>Cancel</Button>
                    <Button onClick={handleSave} disabled={saving || loading}>
                        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
