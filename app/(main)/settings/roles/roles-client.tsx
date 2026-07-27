'use client'

import { useState, useEffect } from 'react'
import { Plus, Loader2, Shield, Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface Permission {
    id: string
    resource: string
    action: string
    organizationId: string
}

interface Role {
    id: string
    name: string
    permissions: Permission[]
}

export default function RolesClient() {
    const { toast } = useToast()
    const [loading, setLoading] = useState(true)
    const [roles, setRoles] = useState<Role[]>([])
    const [availablePermissions, setAvailablePermissions] = useState<Permission[]>([])

    // Create Role State
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [newRoleName, setNewRoleName] = useState('')
    const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(new Set())
    const [creating, setCreating] = useState(false)

    // Edit Role State
    const [editingRole, setEditingRole] = useState<Role | null>(null)
    const [editRoleName, setEditRoleName] = useState('')
    const [editSelectedPermissions, setEditSelectedPermissions] = useState<Set<string>>(new Set())
    const [updating, setUpdating] = useState(false)

    // Delete Role State
    const [deletingRole, setDeletingRole] = useState<Role | null>(null)
    const [deleting, setDeleting] = useState(false)

    // Seeding State
    const [seeding, setSeeding] = useState(false)

    useEffect(() => {
        fetchRoles()
    }, [])

    const fetchRoles = async () => {
        try {
            setLoading(true)
            const res = await fetch('/api/organization/roles')
            const data = await res.json()
            if (res.ok) {
                setRoles(data.roles || [])
                setAvailablePermissions(data.availablePermissions || [])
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

    const handleSeedPermissions = async () => {
        try {
            setSeeding(true)
            const res = await fetch('/api/setup/permissions', { method: 'POST' })
            const data = await res.json()
            if (res.ok) {
                toast({ title: 'Success', description: 'Permissions seeded successfully' })
                fetchRoles() // Reload to see them
            } else {
                throw new Error(data.error)
            }
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to seed permissions',
                variant: 'destructive'
            })
        } finally {
            setSeeding(false)
        }
    }

    const handleCreateRole = async () => {
        if (!newRoleName.trim()) {
            toast({ title: 'Error', description: 'Role name is required', variant: 'destructive' })
            return
        }

        try {
            setCreating(true)
            const res = await fetch('/api/organization/roles', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: newRoleName,
                    permissionIds: Array.from(selectedPermissions)
                })
            })

            const data = await res.json()
            if (!res.ok) throw new Error(data.error)

            toast({ title: 'Success', description: 'Role created successfully' })
            setIsCreateOpen(false)
            setNewRoleName('')
            setSelectedPermissions(new Set())
            fetchRoles()

        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to create role',
                variant: 'destructive'
            })
        } finally {
            setCreating(false)
        }
    }

    const handleUpdateRole = async () => {
        if (!editingRole || !editRoleName.trim()) return

        try {
            setUpdating(true)
            const res = await fetch(`/api/organization/roles/${editingRole.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: editRoleName,
                    permissionIds: Array.from(editSelectedPermissions)
                })
            })

            const data = await res.json()
            if (!res.ok) throw new Error(data.error)

            toast({ title: 'Success', description: 'Role updated successfully' })
            setEditingRole(null)
            fetchRoles()
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to update role',
                variant: 'destructive'
            })
        } finally {
            setUpdating(false)
        }
    }

    const handleDeleteRole = async () => {
        if (!deletingRole) return

        try {
            setDeleting(true)
            const res = await fetch(`/api/organization/roles/${deletingRole.id}`, {
                method: 'DELETE'
            })

            const data = await res.json()
            if (!res.ok) throw new Error(data.error)

            toast({ title: 'Success', description: 'Role deleted successfully' })
            setDeletingRole(null)
            fetchRoles()
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to delete role',
                variant: 'destructive'
            })
        } finally {
            setDeleting(false)
        }
    }

    const openEditDialog = (role: Role) => {
        setEditingRole(role)
        setEditRoleName(role.name)
        setEditSelectedPermissions(new Set(role.permissions.map(p => p.id)))
    }

    const togglePermission = (id: string, isEdit: boolean) => {
        const currentSet = isEdit ? editSelectedPermissions : selectedPermissions
        const setFn = isEdit ? setEditSelectedPermissions : setSelectedPermissions

        const newSet = new Set(currentSet)
        if (newSet.has(id)) {
            newSet.delete(id)
        } else {
            newSet.add(id)
        }
        setFn(newSet)
    }

    // Group permissions by resource for UI
    const permissionsByResource = (availablePermissions || []).reduce((acc, perm) => {
        if (!acc[perm.resource]) acc[perm.resource] = []
        acc[perm.resource].push(perm)
        return acc
    }, {} as Record<string, Permission[]>)

    const renderPermissionCheckboxes = (isEdit: boolean) => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(permissionsByResource).map(([resource, perms]) => (
                <Card key={resource} className="p-4">
                    <h4 className="font-semibold mb-3 capitalize flex items-center gap-2">
                        <Shield className="w-4 h-4 text-blue-500" />
                        {resource.replace('_', ' ')}
                    </h4>
                    <div className="space-y-2">
                        {perms.map((perm) => (
                            <div key={perm.id} className="flex items-center space-x-2">
                                <Checkbox
                                    id={`${isEdit ? 'edit' : 'create'}-${perm.id}`}
                                    checked={isEdit ? editSelectedPermissions.has(perm.id) : selectedPermissions.has(perm.id)}
                                    onCheckedChange={() => togglePermission(perm.id, isEdit)}
                                />
                                <label
                                    htmlFor={`${isEdit ? 'edit' : 'create'}-${perm.id}`}
                                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 capitalize"
                                >
                                    {perm.action}
                                </label>
                            </div>
                        ))}
                    </div>
                </Card>
            ))}
        </div>
    )

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Roles & Permissions</h2>
                    <p className="text-muted-foreground">Manage custom roles and granular access controls.</p>
                </div>
                <div className="flex gap-2">
                    {availablePermissions.length === 0 && !loading && (
                        <Button variant="outline" onClick={handleSeedPermissions} disabled={seeding}>
                            {seeding && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Initialize System Permissions
                        </Button>
                    )}
                    <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                Create Role
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle>Create Custom Role</DialogTitle>
                                <DialogDescription>Define a new role and assign specific permissions.</DialogDescription>
                            </DialogHeader>

                            <div className="space-y-4 py-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="roleName">Role Name</Label>
                                    <Input
                                        id="roleName"
                                        value={newRoleName}
                                        onChange={(e) => setNewRoleName(e.target.value)}
                                        placeholder="e.g. Finance Viewer"
                                    />
                                </div>

                                <div className="space-y-4">
                                    <Label>Permissions</Label>
                                    {renderPermissionCheckboxes(false)}
                                </div>
                            </div>

                            <DialogFooter>
                                <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                                <Button onClick={handleCreateRole} disabled={creating}>
                                    {creating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Create Role
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center p-8">
                    <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {/* Enum Roles (Visual only, hardcoded representation) */}
                    <Card className="bg-gray-50 dark:bg-gray-900 border-dashed">
                        <CardHeader>
                            <CardTitle>System Roles</CardTitle>
                            <CardDescription>Built-in roles (Admin, Manager, Member)</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <Badge variant="secondary">Owner</Badge>
                                <Badge variant="secondary">Admin</Badge>
                                <Badge variant="secondary">Manager</Badge>
                                <Badge variant="secondary">User</Badge>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Custom Roles */}
                    {roles.map((role) => (
                        <Card key={role.id} className="relative group">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-xl font-bold">{role.name}</CardTitle>
                                <Shield className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="mt-4 flex flex-wrap gap-2 mb-4">
                                    {role.permissions.map(perm => (
                                        <Badge key={perm.id} variant="outline" className="text-xs">
                                            {perm.resource}:{perm.action}
                                        </Badge>
                                    ))}
                                    {role.permissions.length === 0 && <span className="text-sm text-muted-foreground">No permissions</span>}
                                </div>

                                <div className="flex justify-end gap-2 pt-2 border-t mt-auto">
                                    <Button variant="ghost" size="sm" onClick={() => openEditDialog(role)}>
                                        Edit
                                    </Button>
                                    <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => setDeletingRole(role)}>
                                        Delete
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Edit Dialog */}
            <Dialog open={!!editingRole} onOpenChange={(open) => !open && setEditingRole(null)}>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Edit Role</DialogTitle>
                        <DialogDescription>Modify permissions for {editingRole?.name}</DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="editRoleName">Role Name</Label>
                            <Input
                                id="editRoleName"
                                value={editRoleName}
                                onChange={(e) => setEditRoleName(e.target.value)}
                                placeholder="e.g. Finance Viewer"
                            />
                        </div>

                        <div className="space-y-4">
                            <Label>Permissions</Label>
                            {renderPermissionCheckboxes(true)}
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditingRole(null)}>Cancel</Button>
                        <Button onClick={handleUpdateRole} disabled={updating}>
                            {updating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save Changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={!!deletingRole} onOpenChange={(open) => !open && setDeletingRole(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Role</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete the role <strong>{deletingRole?.name}</strong>? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeletingRole(null)}>Cancel</Button>
                        <Button
                            variant="destructive"
                            onClick={handleDeleteRole}
                            disabled={deleting}
                        >
                            {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Delete Role
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
