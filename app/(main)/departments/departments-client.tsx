'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
    Building2, Plus, Search, MoreVertical,
    Pencil, Trash2, Users, DollarSign,
    ArrowRight, Loader2, BarChart3
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { Badge } from '@/components/ui/badge'

interface Department {
    id: string
    name: string
    description: string | null
    slug: string
    color: string | null
    _count: {
        users: number
    }
    manager: {
        id: string
        name: string | null
        image: string | null
    } | null
}

const DEPARTMENT_TEMPLATES = [
    { name: 'Engineering', color: '#7c3aed', category: 'Technical' }, // violet-600
    { name: 'Product', color: '#db2777', category: 'Product' }, // pink-600
    { name: 'Design', color: '#c026d3', category: 'Creative' }, // fuchsia-600
    { name: 'Sales', color: '#16a34a', category: 'Business' }, // green-600
    { name: 'Marketing', color: '#ea580c', category: 'Business' }, // orange-600
    { name: 'Customer Success', color: '#0891b2', category: 'Business' }, // cyan-600
    { name: 'Finance', color: '#ca8a04', category: 'Operations' }, // yellow-600
    { name: 'HR', color: '#be123c', category: 'Operations' }, // rose-600
    { name: 'IT & Security', color: '#4f46e5', category: 'Technical' }, // indigo-600
    { name: 'Legal', color: '#475569', category: 'Operations' }, // slate-600
    { name: 'Operations', color: '#57534e', category: 'Operations' }, // stone-600
    { name: 'R&D', color: '#9333ea', category: 'Technical' } // purple-600
]

export default function DepartmentsClient() {
    const router = useRouter()
    const { toast } = useToast()
    const [departments, setDepartments] = useState<Department[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')

    // Create/Edit Modal State
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingDept, setEditingDept] = useState<Department | null>(null)
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        color: '#3b82f6' // Default blue
    })
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        fetchDepartments()
    }, [])

    const fetchDepartments = async () => {
        try {
            const res = await fetch('/api/organization/departments')
            const data = await res.json()
            if (res.ok) {
                setDepartments(data.departments)
            }
        } catch (error) {
            console.error('Failed to load departments', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSubmitting(true)

        try {
            const url = editingDept
                ? `/api/organization/departments/${editingDept.id}`
                : '/api/organization/departments'

            const method = editingDept ? 'PUT' : 'POST'

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            })

            if (!res.ok) throw new Error('Failed to save')

            toast({
                title: editingDept ? 'Department Updated' : 'Department Created',
                description: `Successfully saved ${formData.name}`
            })

            setIsModalOpen(false)
            fetchDepartments()
            setFormData({ name: '', description: '', color: '#3b82f6' })
            setEditingDept(null)

        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to save department',
                variant: 'destructive'
            })
        } finally {
            setSubmitting(false)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this department? Users will be unassigned.')) return

        try {
            const res = await fetch(`/api/organization/departments/${id}`, {
                method: 'DELETE'
            })

            if (!res.ok) throw new Error('Failed to delete')

            toast({
                title: 'Department Deleted',
                description: 'The department has been removed.'
            })
            fetchDepartments()
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to delete department',
                variant: 'destructive'
            })
        }
    }

    const openCreateModal = () => {
        setEditingDept(null)
        setFormData({ name: '', description: '', color: '#3b82f6' })
        setIsModalOpen(true)
    }

    const openEditModal = (dept: Department) => {
        setEditingDept(dept)
        setFormData({
            name: dept.name,
            description: dept.description || '',
            color: dept.color || '#3b82f6'
        })
        setIsModalOpen(true)
    }

    const filteredDepartments = departments.filter(dept =>
        dept.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dept.description?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <Building2 className="w-8 h-8 text-indigo-600" />
                            Departments
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">
                            Organize your team and track usage by department
                        </p>
                    </div>
                    <Button onClick={openCreateModal} className="bg-indigo-600 hover:bg-indigo-700">
                        <Plus className="w-4 h-4 mr-2" />
                        New Department
                    </Button>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <Card>
                        <CardContent className="p-6 flex items-center gap-4">
                            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                                <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Total Departments</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{departments.length}</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6 flex items-center gap-4">
                            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                                <Users className="w-6 h-6 text-green-600 dark:text-green-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Total Members</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {departments.reduce((acc, curr) => acc + curr._count.users, 0)}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6 flex items-center gap-4">
                            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                                <DollarSign className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Tracked Budget</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">—</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Search */}
                <div className="mb-6 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                        placeholder="Search departments..."
                        className="pl-10 max-w-md"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                {/* Content */}
                {loading ? (
                    <div className="flex justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                    </div>
                ) : filteredDepartments.length === 0 ? (
                    <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                        <Building2 className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No departments found</h3>
                        <p className="text-gray-500 dark:text-gray-400 mb-6">Create your first department to get started.</p>
                        <Button onClick={openCreateModal} variant="outline">Create Department</Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredDepartments.map((dept) => (
                            <Card key={dept.id} className="group hover:shadow-md transition-shadow">
                                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                                    <div className="flex items-center gap-2">
                                        <div
                                            className="w-3 h-3 rounded-full"
                                            style={{ backgroundColor: dept.color || '#3b82f6' }}
                                        />
                                        <CardTitle className="text-lg font-semibold truncate">
                                            {dept.name}
                                        </CardTitle>
                                    </div>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                <MoreVertical className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => openEditModal(dept)}>
                                                <Pencil className="mr-2 h-4 w-4" /> Edit
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => router.push(`/departments/${dept.slug}`)}>
                                                <BarChart3 className="mr-2 h-4 w-4" /> View Details
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                                onClick={() => handleDelete(dept.id)}
                                                className="text-red-600 focus:text-red-600"
                                            >
                                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 min-h-[40px] mb-4">
                                        {dept.description || 'No description provided.'}
                                    </p>

                                    <div className="flex items-center justify-between text-sm">
                                        <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                                            <Users className="w-4 h-4" />
                                            <span>{dept._count.users} members</span>
                                        </div>
                                        {dept.manager && (
                                            <div className="flex items-center gap-1.5" title={`Manager: ${dept.manager.name}`}>
                                                <div className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-700">
                                                    {dept.manager.name?.[0] || 'M'}
                                                </div>
                                                <span className="text-xs text-gray-500">Manager</span>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                                <CardFooter className="pt-2">
                                    <Button
                                        variant="ghost"
                                        className="w-full justify-between hover:bg-indigo-50 dark:hover:bg-indigo-900/10 group-hover:text-indigo-600"
                                        asChild
                                    >
                                        <Link href={`/departments/${dept.slug}`}>
                                            View Analytics <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                        </Link>
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Dialog */}
                <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                    <DialogContent className="sm:max-w-[600px]">
                        <DialogHeader>
                            <DialogTitle>{editingDept ? 'Edit Department' : 'New Department'}</DialogTitle>
                            <DialogDescription>
                                Create a department to group users and track their spending.
                            </DialogDescription>
                        </DialogHeader>

                        {!editingDept && (
                            <div className="mb-6">
                                <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 block">
                                    Smart Suggestions
                                </Label>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                    {DEPARTMENT_TEMPLATES.map((template) => (
                                        <button
                                            key={template.name}
                                            type="button"
                                            onClick={() => {
                                                setFormData({
                                                    ...formData,
                                                    name: template.name,
                                                    color: template.color
                                                })
                                            }}
                                            className="flex items-center gap-2 p-2 rounded-lg border border-dashed border-gray-200 dark:border-gray-700 hover:border-solid hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/10 transition-all text-left group"
                                        >
                                            <div
                                                className="w-3 h-3 rounded-full flex-shrink-0"
                                                style={{ backgroundColor: template.color }}
                                            />
                                            <span className="text-sm font-medium text-gray-600 dark:text-gray-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                                                {template.name}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Department Name</Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="e.g. Engineering"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="description">Description (Optional)</Label>
                                <Textarea
                                    id="description"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="What is this department for?"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="color">Label Color</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="color"
                                        type="color"
                                        value={formData.color}
                                        onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                                        className="w-12 h-10 p-1"
                                    />
                                    <Input
                                        value={formData.color}
                                        onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                                        placeholder="#000000"
                                        pattern="^#[0-9A-Fa-f]{6}$"
                                        className="flex-1"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                                <Button type="submit" disabled={submitting}>
                                    {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                    Save Changes
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    )
}
