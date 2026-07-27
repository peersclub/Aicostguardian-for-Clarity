'use client'

import { useState, useEffect } from 'react'
import { Loader2, Shield, Building2 } from 'lucide-react'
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
import { useToast } from '@/components/ui/use-toast'
import { Badge } from '@/components/ui/badge'

interface Role {
    id: string
    name: string
    permissions?: { id: string; resource: string; action: string }[]
}

interface DepartmentRolesModalProps {
    isOpen: boolean
    onClose: () => void
    departmentId: string | null
    departmentName: string
    onSuccess?: () => void
}

export function DepartmentRolesModal({
    isOpen,
    onClose,
    departmentId,
    departmentName,
    onSuccess
}: DepartmentRolesModalProps) {
    const { toast } = useToast()
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [availableRoles, setAvailableRoles] = useState<Role[]>([])
    const [selectedRoleIds, setSelectedRoleIds] = useState<Set<string>>(new Set())
    const [currentRoles, setCurrentRoles] = useState<Role[]>([])

    // Load available roles and current department roles when modal opens
    useEffect(() => {
        if (isOpen && departmentId) {
            fetchData()
        }
    }, [isOpen, departmentId])

    const fetchData = async () => {
        try {
            setLoading(true)

            // Fetch all available roles
            const rolesRes = await fetch('/api/organization/roles')
            const rolesData = await rolesRes.json()

            if (rolesRes.ok) {
                setAvailableRoles(rolesData.roles || [])
            }

            // Fetch current department roles
            const deptRes = await fetch(`/api/organization/departments/${departmentId}/roles`)
            const deptData = await deptRes.json()

            if (deptRes.ok) {
                setCurrentRoles(deptData.roles || [])
                setSelectedRoleIds(new Set((deptData.roles || []).map((r: Role) => r.id)))
            }
        } catch (error) {
            console.error('Failed to fetch data:', error)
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
        if (!departmentId) return

        try {
            setSaving(true)
            const res = await fetch(`/api/organization/departments/${departmentId}/roles`, {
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
                description: `Department roles for "${departmentName}" have been updated. All users in this department will inherit these roles.`
            })

            onSuccess?.()
            onClose()
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to update department roles',
                variant: 'destructive'
            })
        } finally {
            setSaving(false)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[500px] bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
                <DialogHeader>
                    <DialogTitle className="text-gray-900 dark:text-white flex items-center gap-2">
                        <Building2 className="w-5 h-5 text-blue-500" />
                        Department Roles
                    </DialogTitle>
                    <DialogDescription className="text-gray-600 dark:text-gray-400">
                        Assign roles to <strong>{departmentName}</strong>. All users in this department will automatically inherit these roles.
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
                                <div className="text-center py-4">
                                    <p className="text-sm text-gray-500 italic">
                                        No custom roles defined yet.
                                    </p>
                                    <p className="text-xs text-gray-400 mt-1">
                                        Go to Settings → Roles to create custom roles.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <div className="text-xs text-gray-500 mb-2">
                                        Select roles to assign to all users in this department:
                                    </div>
                                    {availableRoles.map(role => (
                                        <div
                                            key={role.id}
                                            className="flex items-start space-x-3 border p-3 rounded-lg border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                                        >
                                            <Checkbox
                                                id={`dept-role-${role.id}`}
                                                checked={selectedRoleIds.has(role.id)}
                                                onCheckedChange={() => toggleRole(role.id)}
                                            />
                                            <div className="flex-1">
                                                <label
                                                    htmlFor={`dept-role-${role.id}`}
                                                    className="text-sm font-medium leading-none cursor-pointer text-gray-900 dark:text-gray-100"
                                                >
                                                    {role.name}
                                                </label>
                                                {role.permissions && role.permissions.length > 0 && (
                                                    <div className="flex flex-wrap gap-1 mt-2">
                                                        {role.permissions.slice(0, 3).map(perm => (
                                                            <Badge
                                                                key={perm.id}
                                                                variant="outline"
                                                                className="text-[10px] text-gray-500"
                                                            >
                                                                {perm.resource}:{perm.action}
                                                            </Badge>
                                                        ))}
                                                        {role.permissions.length > 3 && (
                                                            <Badge variant="outline" className="text-[10px] text-gray-400">
                                                                +{role.permissions.length - 3} more
                                                            </Badge>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </>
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
