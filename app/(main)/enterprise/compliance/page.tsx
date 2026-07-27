'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Download, Database, Shield, Clock, FileText } from 'lucide-react'
import { format } from 'date-fns'

export default function CompliancePage() {
    const [activeTab, setActiveTab] = useState('exports')
    const [exports, setExports] = useState<any[]>([])
    const [backups, setBackups] = useState<any[]>([])
    const [policy, setPolicy] = useState<any>({ messagesDays: 365, logsDays: 90, backupsDays: 30 })
    const [auditLogs, setAuditLogs] = useState<any[]>([])
    const [searchQuery, setSearchQuery] = useState('')
    const [foundUsers, setFoundUsers] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(false)

    useEffect(() => {
        fetchExports()
        fetchBackups()
        fetchPolicy()
        fetchAuditLogs()
    }, [])

    const fetchExports = async () => {
        const res = await fetch('/api/enterprise/export')
        if (res.ok) setExports(await res.json())
    }

    const fetchBackups = async () => {
        const res = await fetch('/api/enterprise/backup')
        if (res.ok) setBackups(await res.json())
    }

    const fetchPolicy = async () => {
        const res = await fetch('/api/enterprise/compliance')
        if (res.ok) setPolicy(await res.json())
    }

    const fetchAuditLogs = async () => {
        const res = await fetch('/api/enterprise/audit')
        if (res.ok) setAuditLogs(await res.json())
    }

    const handleExport = async (format: string) => {
        setIsLoading(true)
        try {
            const res = await fetch('/api/enterprise/export', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ format })
            })
            if (!res.ok) throw new Error('Export failed')
            toast.success('Export started')
            fetchExports()
        } catch (error) {
            toast.error('Failed to start export')
        } finally {
            setIsLoading(false)
        }
    }

    const handleBackup = async () => {
        setIsLoading(true)
        try {
            const res = await fetch('/api/enterprise/backup', { method: 'POST' })
            if (!res.ok) throw new Error('Backup failed')
            toast.success('Backup started')
            fetchBackups()
        } catch (error) {
            toast.error('Failed to start backup')
        } finally {
            setIsLoading(false)
        }
    }

    const handleUpdatePolicy = async () => {
        setIsLoading(true)
        try {
            const res = await fetch('/api/enterprise/compliance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(policy)
            })
            if (!res.ok) throw new Error('Update failed')
            toast.success('Policy updated')
        } catch (error) {
            toast.error('Failed to update policy')
        } finally {
            setIsLoading(false)
        }
    }

    const handleSearchUsers = async () => {
        if (!searchQuery) return
        setIsLoading(true)
        try {
            const res = await fetch(`/api/enterprise/users?q=${encodeURIComponent(searchQuery)}`)
            if (res.ok) setFoundUsers(await res.json())
        } catch (error) {
            toast.error('Search failed')
        } finally {
            setIsLoading(false)
        }
    }

    const handleDeleteUser = async (userId: string) => {
        if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return
        setIsLoading(true)
        try {
            const res = await fetch(`/api/enterprise/users?userId=${userId}`, { method: 'DELETE' })
            if (!res.ok) throw new Error('Deletion failed')
            toast.success('User deleted')
            setFoundUsers(foundUsers.filter(u => u.id !== userId))
        } catch (error) {
            toast.error('Failed to delete user')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="container mx-auto py-10 space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Enterprise Compliance</h1>
                    <p className="text-muted-foreground">Manage data exports, backups, and retention policies.</p>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                <TabsList>
                    <TabsTrigger value="exports" className="flex items-center gap-2">
                        <FileText className="w-4 h-4" /> Data Exports
                    </TabsTrigger>
                    <TabsTrigger value="backups" className="flex items-center gap-2">
                        <Database className="w-4 h-4" /> Backups
                    </TabsTrigger>
                    <TabsTrigger value="retention" className="flex items-center gap-2">
                        <Shield className="w-4 h-4" /> Retention Policy
                    </TabsTrigger>
                    <TabsTrigger value="audit" className="flex items-center gap-2">
                        <Clock className="w-4 h-4" /> Audit Logs
                    </TabsTrigger>
                    <TabsTrigger value="users" className="flex items-center gap-2">
                        <Shield className="w-4 h-4" /> User Management
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="exports" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Data Export</CardTitle>
                            <CardDescription>Export all organization data in JSON or CSV format.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex gap-4">
                                <Button onClick={() => handleExport('JSON')} disabled={isLoading}>
                                    <Download className="w-4 h-4 mr-2" /> Export JSON
                                </Button>
                                <Button variant="outline" onClick={() => handleExport('CSV')} disabled={isLoading}>
                                    <Download className="w-4 h-4 mr-2" /> Export CSV
                                </Button>
                            </div>

                            <div className="border rounded-md">
                                <div className="p-4 bg-muted/50 font-medium grid grid-cols-5 gap-4">
                                    <div>Date</div>
                                    <div>User</div>
                                    <div>Format</div>
                                    <div>Status</div>
                                    <div>Action</div>
                                </div>
                                {exports.map((exp) => (
                                    <div key={exp.id} className="p-4 border-t grid grid-cols-5 gap-4 items-center">
                                        <div>{format(new Date(exp.createdAt), 'MMM d, yyyy HH:mm')}</div>
                                        <div>{exp.user?.name || exp.user?.email}</div>
                                        <div>{exp.format}</div>
                                        <div>
                                            <span className={`px-2 py-1 rounded-full text-xs ${exp.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                                    exp.status === 'FAILED' ? 'bg-red-100 text-red-800' :
                                                        'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {exp.status}
                                            </span>
                                        </div>
                                        <div>
                                            {exp.url && (
                                                <a href={exp.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm">
                                                    Download
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {exports.length === 0 && (
                                    <div className="p-8 text-center text-muted-foreground">No exports found</div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="backups" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Database Backups</CardTitle>
                            <CardDescription>Manage automated and manual database backups.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Button onClick={handleBackup} disabled={isLoading}>
                                <Database className="w-4 h-4 mr-2" /> Create Manual Backup
                            </Button>

                            <div className="border rounded-md">
                                <div className="p-4 bg-muted/50 font-medium grid grid-cols-4 gap-4">
                                    <div>Date</div>
                                    <div>Size</div>
                                    <div>Status</div>
                                    <div>Action</div>
                                </div>
                                {backups.map((backup) => (
                                    <div key={backup.id} className="p-4 border-t grid grid-cols-4 gap-4 items-center">
                                        <div>{format(new Date(backup.createdAt), 'MMM d, yyyy HH:mm')}</div>
                                        <div>{backup.size ? `${(backup.size / 1024 / 1024).toFixed(2)} MB` : '-'}</div>
                                        <div>
                                            <span className={`px-2 py-1 rounded-full text-xs ${backup.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                                    backup.status === 'FAILED' ? 'bg-red-100 text-red-800' :
                                                        'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {backup.status}
                                            </span>
                                        </div>
                                        <div>
                                            {backup.url && (
                                                <a href={backup.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm">
                                                    Download
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {backups.length === 0 && (
                                    <div className="p-8 text-center text-muted-foreground">No backups found</div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="retention" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Data Retention Policy</CardTitle>
                            <CardDescription>Configure how long data is retained before automatic deletion.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid gap-4 max-w-md">
                                <div className="space-y-2">
                                    <Label>Message Retention (Days)</Label>
                                    <Input
                                        type="number"
                                        value={policy.messagesDays}
                                        onChange={(e) => setPolicy({ ...policy, messagesDays: parseInt(e.target.value) })}
                                    />
                                    <p className="text-xs text-muted-foreground">Set to 0 to keep indefinitely.</p>
                                </div>
                                <div className="space-y-2">
                                    <Label>Usage Logs Retention (Days)</Label>
                                    <Input
                                        type="number"
                                        value={policy.logsDays}
                                        onChange={(e) => setPolicy({ ...policy, logsDays: parseInt(e.target.value) })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Backup Retention (Days)</Label>
                                    <Input
                                        type="number"
                                        value={policy.backupsDays}
                                        onChange={(e) => setPolicy({ ...policy, backupsDays: parseInt(e.target.value) })}
                                    />
                                </div>
                                <Button onClick={handleUpdatePolicy} disabled={isLoading}>
                                    Save Policy
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="audit" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Audit Logs</CardTitle>
                            <CardDescription>View sensitive actions performed within your organization.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="border rounded-md">
                                <div className="p-4 bg-muted/50 font-medium grid grid-cols-5 gap-4">
                                    <div>Date</div>
                                    <div>User</div>
                                    <div>Action</div>
                                    <div>Severity</div>
                                    <div>Status</div>
                                </div>
                                {auditLogs.map((log) => (
                                    <div key={log.id} className="p-4 border-t grid grid-cols-5 gap-4 items-center text-sm">
                                        <div>{format(new Date(log.createdAt), 'MMM d, HH:mm:ss')}</div>
                                        <div>{log.user?.name || log.user?.email || 'System'}</div>
                                        <div>{log.action}</div>
                                        <div>
                                            <span className={`px-2 py-1 rounded-full text-xs ${log.severity === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                                                    log.severity === 'HIGH' ? 'bg-orange-100 text-orange-800' :
                                                        'bg-blue-100 text-blue-800'
                                                }`}>
                                                {log.severity}
                                            </span>
                                        </div>
                                        <div>
                                            {log.success ? (
                                                <span className="text-green-600">Success</span>
                                            ) : (
                                                <span className="text-red-600">Failed</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {auditLogs.length === 0 && (
                                    <div className="p-8 text-center text-muted-foreground">No audit logs found</div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="users" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>User Management (GDPR)</CardTitle>
                            <CardDescription>Search and delete users permanently (Right to be Forgotten).</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex gap-2">
                                <Input
                                    placeholder="Search by name or email..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                <Button onClick={handleSearchUsers} disabled={isLoading}>Search</Button>
                            </div>

                            <div className="border rounded-md">
                                <div className="p-4 bg-muted/50 font-medium grid grid-cols-4 gap-4">
                                    <div>Name</div>
                                    <div>Email</div>
                                    <div>Role</div>
                                    <div>Action</div>
                                </div>
                                {foundUsers.map((user) => (
                                    <div key={user.id} className="p-4 border-t grid grid-cols-4 gap-4 items-center">
                                        <div>{user.name}</div>
                                        <div>{user.email}</div>
                                        <div>{user.role}</div>
                                        <div>
                                            <Button variant="destructive" size="sm" onClick={() => handleDeleteUser(user.id)} disabled={isLoading}>
                                                Delete Data
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                                {foundUsers.length === 0 && searchQuery && (
                                    <div className="p-8 text-center text-muted-foreground">No users found</div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
