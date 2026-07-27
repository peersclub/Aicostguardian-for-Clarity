'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Mail, Shield, UserPlus, Loader2, Users, Building2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import { Badge } from '@/components/ui/badge'

interface InviteClientProps {
    userRole: string
}

export default function InviteClient({ userRole }: InviteClientProps) {
    const router = useRouter()
    const { toast } = useToast()
    const [emails, setEmails] = useState('')
    const [role, setRole] = useState('USER')
    const [loading, setLoading] = useState(false)
    const [departments, setDepartments] = useState<{ id: string, name: string }[]>([])
    const [departmentId, setDepartmentId] = useState<string>('')

    // Fetch departments on mount
    useState(() => {
        const fetchDepartments = async () => {
            try {
                const res = await fetch('/api/organization/departments')
                const data = await res.json()
                if (res.ok) {
                    setDepartments(data.departments || [])
                }
            } catch (error) {
                console.error('Failed to load departments', error)
            }
        }
        fetchDepartments()
    })

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        const emailList = emails.split(/[\n,]+/).map(e => e.trim()).filter(e => e)

        if (emailList.length === 0) {
            toast({
                title: 'Error',
                description: 'Please enter at least one valid email address.',
                variant: 'destructive',
            })
            setLoading(false)
            return
        }

        try {
            const res = await fetch('/api/organization/members/invite', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ emails: emailList, role, departmentId }),
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.error || 'Failed to send invitations')
            }

            toast({
                title: 'Invitations Sent',
                description: `Successfully sent ${data.success} invitation${data.success !== 1 ? 's' : ''}.`,
            })

            if (data.failed > 0) {
                toast({
                    title: 'Some invites failed',
                    description: `Could not invite ${data.failed} user(s). Check the list and try again.`,
                    variant: 'destructive',
                })
            } else {
                router.push('/organization/members')
            }

        } catch (error) {
            toast({
                title: 'Error',
                description: error instanceof Error ? error.message : 'An unexpected error occurred',
                variant: 'destructive',
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl mx-auto">
                <div className="mb-8">
                    <Link
                        href="/organization/members"
                        className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors mb-4"
                    >
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        Back to Members
                    </Link>
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                            <UserPlus className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                            Invite Team Members
                        </h1>
                    </div>
                </div>

                <Card className="border-gray-200 dark:border-gray-800 shadow-lg">
                    <form onSubmit={handleInvite}>
                        <CardHeader>
                            <CardTitle>Invitation Details</CardTitle>
                            <CardDescription>
                                Send email invitations to add new members to your organization.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="emails">Email Addresses</Label>
                                <Textarea
                                    id="emails"
                                    placeholder="colleague@company.com, newhire@company.com"
                                    className="min-h-[120px] font-mono text-sm"
                                    value={emails}
                                    onChange={(e) => setEmails(e.target.value)}
                                    required
                                />
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Separate multiple emails with commas or new lines.
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="role">Role</Label>
                                <Select value={role} onValueChange={setRole}>
                                    <SelectTrigger id="role">
                                        <div className="flex items-center gap-2">
                                            <Shield className="w-4 h-4 text-gray-500" />
                                            <SelectValue placeholder="Select a role" />
                                        </div>
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="USER">
                                            <div className="flex flex-col">
                                                <span className="font-medium">User</span>
                                                <span className="text-xs text-gray-500">Regular access to features</span>
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="MANAGER">
                                            <div className="flex flex-col">
                                                <span className="font-medium">Manager</span>
                                                <span className="text-xs text-gray-500">Can manage members</span>
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="ADMIN">
                                            <div className="flex flex-col">
                                                <span className="font-medium">Admin</span>
                                                <span className="text-xs text-gray-500">Full organization access</span>
                                            </div>
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="department">Department (Optional)</Label>
                                <Select value={departmentId} onValueChange={setDepartmentId}>
                                    <SelectTrigger id="department">
                                        <div className="flex items-center gap-2">
                                            <Building2 className="w-4 h-4 text-gray-500" />
                                            <SelectValue placeholder="Select a department" />
                                        </div>
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">No Department</SelectItem>
                                        {departments.map(dept => (
                                            <SelectItem key={dept.id} value={dept.id}>
                                                {dept.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg flex gap-3 items-start border border-blue-100 dark:border-blue-800">
                                <Users className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                                <div className="text-sm text-blue-800 dark:text-blue-200">
                                    <p className="font-medium mb-1">About roles</p>
                                    <p>
                                        New members will receive an email to join your organization.
                                        They will have access immediately after accepting.
                                    </p>
                                </div>
                            </div>
                        </CardContent>

                        <CardFooter className="flex justify-between border-t border-gray-100 dark:border-gray-800 pt-6">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => router.push('/organization/members')}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                className="bg-blue-600 hover:bg-blue-700 text-white"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Sending...
                                    </>
                                ) : (
                                    <>
                                        <Mail className="w-4 h-4 mr-2" />
                                        Send Invitations
                                    </>
                                )}
                            </Button>
                        </CardFooter>
                    </form>
                </Card>
            </div>
        </div>
    )
}
