'use client'

import { useState, useEffect } from 'react'
import {
    Search, Plus, Book, Star, Trash2, Edit2,
    Copy, Check, MoreVertical, Folder, Tag, Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from '@/components/ui/dialog'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

export interface PromptTemplate {
    id: string
    title: string
    content: string
    category: string
    tags: string[]
    isFavorite?: boolean
    lastUsedAt?: Date
}

interface PromptLibraryProps {
    isOpen: boolean
    onClose: () => void
    onSelect: (content: string) => void
    onSave?: (template: Omit<PromptTemplate, 'id'>) => void
}

export function PromptLibrary({ isOpen, onClose, onSelect, onSave }: PromptLibraryProps) {
    const [templates, setTemplates] = useState<PromptTemplate[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedCategory, setSelectedCategory] = useState<string>('All')
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)

    // New template state
    const [newTemplate, setNewTemplate] = useState({
        title: '',
        content: '',
        category: 'General',
        tags: ''
    })

    const loadTemplates = async () => {
        setIsLoading(true)
        try {
            const response = await fetch('/api/aioptimise/prompts')
            if (response.ok) {
                const data = await response.json()
                setTemplates(data)
            } else {
                toast.error('Failed to load prompt templates')
            }
        } catch (error) {
            console.error('Error loading templates:', error)
            toast.error('Failed to load prompt templates')
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        if (isOpen) {
            loadTemplates()
        }
    }, [isOpen])

    const categories = ['All', ...Array.from(new Set(templates.map(t => t.category)))]

    const filteredTemplates = templates.filter(t => {
        const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            t.content.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesCategory = selectedCategory === 'All' || t.category === selectedCategory
        return matchesSearch && matchesCategory
    })

    const handleSave = async () => {
        if (!newTemplate.title || !newTemplate.content) {
            toast.error('Title and content are required')
            return
        }

        setIsSubmitting(true)
        try {
            const tagsList = newTemplate.tags.split(',').map(t => t.trim()).filter(Boolean)

            const response = await fetch('/api/aioptimise/prompts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: newTemplate.title,
                    content: newTemplate.content,
                    category: newTemplate.category || 'General',
                    tags: tagsList
                })
            })

            if (response.ok) {
                const savedTemplate = await response.json()
                setTemplates([savedTemplate, ...templates])
                if (onSave) onSave(savedTemplate)
                setIsCreateOpen(false)
                setNewTemplate({ title: '', content: '', category: 'General', tags: '' })
                toast.success('Template saved successfully')
            } else {
                toast.error('Failed to save template')
            }
        } catch (error) {
            console.error('Error saving template:', error)
            toast.error('Failed to save template')
        } finally {
            setIsSubmitting(false)
        }
    }

    const toggleFavorite = async (id: string, currentStatus?: boolean) => {
        // Optimistic update
        setTemplates(templates.map(t =>
            t.id === id ? { ...t, isFavorite: !currentStatus } : t
        ))

        try {
            const response = await fetch(`/api/aioptimise/prompts/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isFavorite: !currentStatus })
            })

            if (!response.ok) {
                // Revert on failure
                setTemplates(templates.map(t =>
                    t.id === id ? { ...t, isFavorite: currentStatus } : t
                ))
                toast.error('Failed to update favorite status')
            }
        } catch (error) {
            // Revert on failure
            setTemplates(templates.map(t =>
                t.id === id ? { ...t, isFavorite: currentStatus } : t
            ))
            toast.error('Failed to update favorite status')
        }
    }

    const deleteTemplate = async (id: string) => {
        if (!confirm('Are you sure you want to delete this template?')) return

        try {
            const response = await fetch(`/api/aioptimise/prompts/${id}`, {
                method: 'DELETE'
            })

            if (response.ok) {
                setTemplates(templates.filter(t => t.id !== id))
                toast.success('Template deleted')
            } else {
                toast.error('Failed to delete template')
            }
        } catch (error) {
            console.error('Error deleting template:', error)
            toast.error('Failed to delete template')
        }
    }

    const handleSelect = async (template: PromptTemplate) => {
        onSelect(template.content)
        onClose()

        // Update last used
        try {
            await fetch(`/api/aioptimise/prompts/${template.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ lastUsed: true })
            })
        } catch (error) {
            console.error('Failed to update usage stats', error)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-3xl h-[80vh] flex flex-col dialog-surface text-white p-0 gap-0 overflow-hidden">
                <div className="p-6 border-b border-subtle flex items-center justify-between">
                    <div>
                        <DialogTitle className="text-xl font-semibold flex items-center gap-2">
                            <Book className="w-5 h-5 text-indigo-400" />
                            Prompt Library
                        </DialogTitle>
                        <DialogDescription className="text-gray-400 mt-1">
                            Manage and select from your collection of prompt templates
                        </DialogDescription>
                    </div>
                    <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2">
                                <Plus className="w-4 h-4" />
                                New Template
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-surface-1 border-subtle text-white">
                            <DialogHeader>
                                <DialogTitle>Create New Template</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-300">Title</label>
                                    <Input
                                        value={newTemplate.title}
                                        onChange={(e) => setNewTemplate({ ...newTemplate, title: e.target.value })}
                                        placeholder="e.g., Bug Report Analysis"
                                        className="bg-surface-2 border-subtle"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-300">Category</label>
                                    <Input
                                        value={newTemplate.category}
                                        onChange={(e) => setNewTemplate({ ...newTemplate, category: e.target.value })}
                                        placeholder="e.g., Engineering"
                                        className="bg-surface-2 border-subtle"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-300">Content</label>
                                    <textarea
                                        value={newTemplate.content}
                                        onChange={(e) => setNewTemplate({ ...newTemplate, content: e.target.value })}
                                        placeholder="Enter prompt content..."
                                        className="w-full h-32 px-3 py-2 bg-surface-2 border border-subtle rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-300">Tags (comma separated)</label>
                                    <Input
                                        value={newTemplate.tags}
                                        onChange={(e) => setNewTemplate({ ...newTemplate, tags: e.target.value })}
                                        placeholder="bug, analysis, report"
                                        className="bg-surface-2 border-subtle"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="ghost" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                                <Button
                                    onClick={handleSave}
                                    disabled={isSubmitting}
                                    className="bg-indigo-600 hover:bg-indigo-700"
                                >
                                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Template'}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="flex flex-1 overflow-hidden">
                    {/* Sidebar */}
                    <div className="w-64 border-r border-subtle p-4 space-y-4 overflow-y-auto">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                            <Input
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search templates..."
                                className="pl-9 bg-surface-2 border-subtle h-9 text-sm"
                            />
                        </div>

                        <div className="space-y-1">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-2">Categories</p>
                            {categories.map(category => (
                                <button
                                    key={category}
                                    onClick={() => setSelectedCategory(category)}
                                    className={cn(
                                        "w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-center justify-between group",
                                        selectedCategory === category
                                            ? "bg-indigo-600/10 text-indigo-400"
                                            : "text-gray-400 hover:bg-surface-2 hover:text-white"
                                    )}
                                >
                                    <span className="flex items-center gap-2">
                                        <Folder className="w-4 h-4" />
                                        {category}
                                    </span>
                                    {category !== 'All' && (
                                        <Badge variant="secondary" className="bg-surface-2 text-gray-500 text-[10px] h-5 px-1.5">
                                            {templates.filter(t => t.category === category).length}
                                        </Badge>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="flex-1 p-6 overflow-y-auto bg-surface-0/50">
                        {isLoading ? (
                            <div className="flex items-center justify-center h-full">
                                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {filteredTemplates.map(template => (
                                        <div
                                            key={template.id}
                                            className="group relative card-surface p-4 hover:border-indigo-500/50 hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-200"
                                        >
                                            <div className="flex items-start justify-between mb-3">
                                                <div className="flex items-center gap-2">
                                                    <div className="p-2 bg-surface-2 rounded-lg group-hover:bg-indigo-500/20 group-hover:text-indigo-400 transition-colors">
                                                        <Book className="w-4 h-4" />
                                                    </div>
                                                    <div>
                                                        <h3 className="font-medium text-white group-hover:text-indigo-400 transition-colors">{template.title}</h3>
                                                        <p className="text-xs text-gray-500">{template.category}</p>
                                                    </div>
                                                </div>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-white">
                                                            <MoreVertical className="w-4 h-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => toggleFavorite(template.id, template.isFavorite)}>
                                                            <Star className={cn("w-4 h-4 mr-2", template.isFavorite ? "fill-yellow-500 text-yellow-500" : "")} />
                                                            {template.isFavorite ? 'Unfavorite' : 'Favorite'}
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem>
                                                            <Edit2 className="w-4 h-4 mr-2" />
                                                            Edit
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem onClick={() => deleteTemplate(template.id)} className="text-red-400 focus:text-red-400">
                                                            <Trash2 className="w-4 h-4 mr-2" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>

                                            <p className="text-sm text-gray-400 line-clamp-3 mb-4 font-mono bg-surface-0/50 p-3 rounded-md border border-subtle/50">
                                                {template.content}
                                            </p>

                                            <div className="flex items-center justify-between mt-auto">
                                                <div className="flex gap-1.5">
                                                    {template.tags.map(tag => (
                                                        <Badge key={tag} variant="outline" className="text-[10px] border-subtle text-gray-500">
                                                            #{tag}
                                                        </Badge>
                                                    ))}
                                                </div>
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleSelect(template)}
                                                    className="opacity-0 group-hover:opacity-100 transition-opacity bg-indigo-600 hover:bg-indigo-700 text-white h-8 text-xs"
                                                >
                                                    Use Template
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {filteredTemplates.length === 0 && (
                                    <div className="flex flex-col items-center justify-center h-full text-gray-500">
                                        <Book className="w-12 h-12 mb-4 opacity-20" />
                                        <p>No templates found</p>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
