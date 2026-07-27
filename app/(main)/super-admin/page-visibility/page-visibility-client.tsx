'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
    Eye, EyeOff, Plus, Trash2, RefreshCw, Loader2,
    ArrowLeft, Globe, Lock, Search, ExternalLink,
    Check, X, Edit2, Save
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/components/ui/use-toast'

interface PageVisibility {
    id: string
    route: string
    title: string | null
    enabled: boolean
    requiresAuth: boolean
    reason: string | null
    createdAt: string
    updatedAt: string
    createdBy: string | null
}

export default function PageVisibilityClient() {
    const { toast } = useToast()
    const [pages, setPages] = useState<PageVisibility[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')
    const [showAddModal, setShowAddModal] = useState(false)
    const [saving, setSaving] = useState(false)

    // Add form state
    const [newRoute, setNewRoute] = useState('')
    const [newTitle, setNewTitle] = useState('')
    const [newEnabled, setNewEnabled] = useState(true)
    const [newRequiresAuth, setNewRequiresAuth] = useState(true)
    const [newReason, setNewReason] = useState('')

    useEffect(() => {
        fetchPages()
    }, [])

    const fetchPages = async () => {
        try {
            const res = await fetch('/api/super-admin/page-visibility')
            if (res.ok) {
                const data = await res.json()
                setPages(data.pages || [])
            }
        } catch (error) {
            console.error('Failed to fetch pages:', error)
            toast({
                title: 'Error',
                description: 'Failed to fetch page visibility rules',
                variant: 'destructive'
            })
        } finally {
            setLoading(false)
        }
    }

    const handleAddPage = async () => {
        if (!newRoute.trim()) {
            toast({
                title: 'Validation Error',
                description: 'Route is required',
                variant: 'destructive'
            })
            return
        }

        setSaving(true)
        try {
            const res = await fetch('/api/super-admin/page-visibility', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    route: newRoute.startsWith('/') ? newRoute : `/${newRoute}`,
                    title: newTitle || null,
                    enabled: newEnabled,
                    requiresAuth: newRequiresAuth,
                    reason: newReason || null
                })
            })

            if (res.ok) {
                const data = await res.json()
                setPages(prev => [...prev, data.page].sort((a, b) => a.route.localeCompare(b.route)))
                setShowAddModal(false)
                resetForm()
                toast({
                    title: 'Success',
                    description: 'Page visibility rule created'
                })
            } else {
                const error = await res.json()
                toast({
                    title: 'Error',
                    description: error.error || 'Failed to create rule',
                    variant: 'destructive'
                })
            }
        } catch (error) {
            console.error('Failed to add page:', error)
        } finally {
            setSaving(false)
        }
    }

    const handleToggleEnabled = async (page: PageVisibility) => {
        try {
            const res = await fetch('/api/super-admin/page-visibility', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: page.id,
                    enabled: !page.enabled
                })
            })

            if (res.ok) {
                setPages(prev => prev.map(p =>
                    p.id === page.id ? { ...p, enabled: !p.enabled } : p
                ))
                toast({
                    title: page.enabled ? 'Page Disabled' : 'Page Enabled',
                    description: `${page.route} is now ${page.enabled ? 'disabled' : 'enabled'}`
                })
            }
        } catch (error) {
            console.error('Failed to toggle page:', error)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this rule?')) return

        try {
            const res = await fetch(`/api/super-admin/page-visibility?id=${id}`, {
                method: 'DELETE'
            })

            if (res.ok) {
                setPages(prev => prev.filter(p => p.id !== id))
                toast({
                    title: 'Deleted',
                    description: 'Page visibility rule deleted'
                })
            }
        } catch (error) {
            console.error('Failed to delete page:', error)
        }
    }

    const resetForm = () => {
        setNewRoute('')
        setNewTitle('')
        setNewEnabled(true)
        setNewRequiresAuth(true)
        setNewReason('')
    }

    const filteredPages = pages.filter(page =>
        page.route.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (page.title?.toLowerCase().includes(searchQuery.toLowerCase()))
    )

    const enabledCount = pages.filter(p => p.enabled).length
    const disabledCount = pages.filter(p => !p.enabled).length
    const publicCount = pages.filter(p => !p.requiresAuth).length

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-violet-950 to-gray-900 p-6">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                    <div>
                        <Link href="/super-admin" className="text-violet-400 hover:text-violet-300 text-sm flex items-center gap-1 mb-2">
                            <ArrowLeft className="w-4 h-4" /> Back to Super Admin
                        </Link>
                        <h1 className="text-3xl font-bold text-white">Page Visibility Control</h1>
                        <p className="text-gray-400 mt-1">Control which pages are accessible to users</p>
                    </div>
                    <div className="flex gap-3">
                        <Button variant="outline" onClick={fetchPages} className="border-white/20 text-white hover:bg-white/10">
                            <RefreshCw className="w-4 h-4 mr-2" />
                            Refresh
                        </Button>
                        <Button onClick={() => setShowAddModal(true)} className="bg-violet-500 hover:bg-violet-600">
                            <Plus className="w-4 h-4 mr-2" />
                            Add Page
                        </Button>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                        <div className="text-2xl font-bold text-white">{pages.length}</div>
                        <div className="text-gray-400 text-sm">Total Rules</div>
                    </div>
                    <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4">
                        <div className="text-2xl font-bold text-green-400">{enabledCount}</div>
                        <div className="text-green-300/70 text-sm">Enabled</div>
                    </div>
                    <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                        <div className="text-2xl font-bold text-red-400">{disabledCount}</div>
                        <div className="text-red-300/70 text-sm">Disabled</div>
                    </div>
                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
                        <div className="text-2xl font-bold text-blue-400">{publicCount}</div>
                        <div className="text-blue-300/70 text-sm">Public Pages</div>
                    </div>
                </div>

                {/* Search */}
                <div className="relative mb-6">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                        placeholder="Search by route or title..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                    />
                </div>

                {/* Pages Table */}
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
                        </div>
                    ) : filteredPages.length === 0 ? (
                        <div className="text-center py-12">
                            <Eye className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-white mb-2">No page rules yet</h3>
                            <p className="text-gray-400 mb-4">Add your first page visibility rule to get started</p>
                            <Button onClick={() => setShowAddModal(true)} className="bg-violet-500 hover:bg-violet-600">
                                <Plus className="w-4 h-4 mr-2" />
                                Add Page
                            </Button>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-white/10">
                                        <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Route</th>
                                        <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Title</th>
                                        <th className="text-center py-4 px-6 text-sm font-medium text-gray-400">Status</th>
                                        <th className="text-center py-4 px-6 text-sm font-medium text-gray-400">Access</th>
                                        <th className="text-left py-4 px-6 text-sm font-medium text-gray-400 hidden lg:table-cell">Reason</th>
                                        <th className="text-right py-4 px-6 text-sm font-medium text-gray-400">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredPages.map((page) => (
                                        <tr key={page.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-2">
                                                    <code className="text-violet-400 font-mono text-sm">{page.route}</code>
                                                    <Link href={page.route} target="_blank" className="text-gray-500 hover:text-white">
                                                        <ExternalLink className="w-3 h-3" />
                                                    </Link>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6 text-gray-300 text-sm">
                                                {page.title || <span className="text-gray-600">—</span>}
                                            </td>
                                            <td className="py-4 px-6 text-center">
                                                <button
                                                    onClick={() => handleToggleEnabled(page)}
                                                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition-colors ${page.enabled
                                                            ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                                                            : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                                                        }`}
                                                >
                                                    {page.enabled ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                                                    {page.enabled ? 'Enabled' : 'Disabled'}
                                                </button>
                                            </td>
                                            <td className="py-4 px-6 text-center">
                                                <Badge variant="outline" className={page.requiresAuth ? 'border-amber-500/30 text-amber-400' : 'border-blue-500/30 text-blue-400'}>
                                                    {page.requiresAuth ? <Lock className="w-3 h-3 mr-1" /> : <Globe className="w-3 h-3 mr-1" />}
                                                    {page.requiresAuth ? 'Login' : 'Public'}
                                                </Badge>
                                            </td>
                                            <td className="py-4 px-6 text-gray-500 text-sm hidden lg:table-cell">
                                                {page.reason || <span className="text-gray-700">—</span>}
                                            </td>
                                            <td className="py-4 px-6">
                                                <div className="flex justify-end">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleDelete(page.id)}
                                                        className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Super Admin Note */}
                <div className="mt-6 p-4 bg-violet-500/10 border border-violet-500/20 rounded-lg">
                    <p className="text-violet-300 text-sm">
                        <strong>Note:</strong> Super admins can always access all pages, even when disabled.
                        Changes take effect immediately for all other users.
                    </p>
                </div>
            </div>

            {/* Add Page Modal */}
            <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
                <DialogContent className="bg-gray-900 border-white/10 text-white max-w-md">
                    <DialogHeader>
                        <DialogTitle>Add Page Visibility Rule</DialogTitle>
                        <DialogDescription className="text-gray-400">
                            Define a route and control its visibility to users.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Route *</Label>
                            <Input
                                value={newRoute}
                                onChange={(e) => setNewRoute(e.target.value)}
                                placeholder="/reports"
                                className="bg-white/5 border-white/10"
                            />
                            <p className="text-xs text-gray-500">The URL path (e.g., /reports, /analytics)</p>
                        </div>

                        <div className="space-y-2">
                            <Label>Title (optional)</Label>
                            <Input
                                value={newTitle}
                                onChange={(e) => setNewTitle(e.target.value)}
                                placeholder="Reports Page"
                                className="bg-white/5 border-white/10"
                            />
                        </div>

                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                            <div>
                                <Label>Enabled</Label>
                                <p className="text-xs text-gray-500">Can users access this page?</p>
                            </div>
                            <Switch checked={newEnabled} onCheckedChange={setNewEnabled} />
                        </div>

                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                            <div>
                                <Label>Requires Login</Label>
                                <p className="text-xs text-gray-500">Is authentication required?</p>
                            </div>
                            <Switch checked={newRequiresAuth} onCheckedChange={setNewRequiresAuth} />
                        </div>

                        {!newEnabled && (
                            <div className="space-y-2">
                                <Label>Reason (for disabled pages)</Label>
                                <Input
                                    value={newReason}
                                    onChange={(e) => setNewReason(e.target.value)}
                                    placeholder="Under maintenance"
                                    className="bg-white/5 border-white/10"
                                />
                            </div>
                        )}
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setShowAddModal(false); resetForm() }} className="border-white/20 text-white hover:bg-white/10">
                            Cancel
                        </Button>
                        <Button onClick={handleAddPage} disabled={saving} className="bg-violet-500 hover:bg-violet-600">
                            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                            Add Page
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
