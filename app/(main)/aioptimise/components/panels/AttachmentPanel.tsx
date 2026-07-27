'use client'

import { useState, useMemo } from 'react'
import {
    X, Download, Trash2, FileText, Image as ImageIcon,
    Film, Music, Code, File, Search, Grid, List,
    ChevronLeft
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { useAttachments, type Attachment, type AttachmentStats } from '../../hooks/useAttachments'

interface AttachmentPanelProps {
    threadId: string | undefined
    isOpen: boolean
    onClose: () => void
}

const typeIcons = {
    IMAGE: ImageIcon,
    DOCUMENT: FileText,
    AUDIO: Music,
    VIDEO: Film,
    CODE: Code,
    OTHER: File,
}

const typeColors = {
    IMAGE: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
    DOCUMENT: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    AUDIO: 'bg-green-500/20 text-green-400 border-green-500/30',
    VIDEO: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    CODE: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    OTHER: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
}

function AttachmentCard({
    attachment,
    viewMode,
    onDownload,
    onDelete
}: {
    attachment: Attachment
    viewMode: 'grid' | 'list'
    onDownload: () => void
    onDelete: () => void
}) {
    const Icon = typeIcons[attachment.type as keyof typeof typeIcons] || File
    const colorClass = typeColors[attachment.type as keyof typeof typeColors] || typeColors.OTHER

    if (viewMode === 'grid') {
        return (
            <div className="relative group bg-gray-800/50 rounded-xl p-3 hover:bg-gray-800 transition-colors border border-gray-700/50">
                {/* Thumbnail/Icon */}
                <div className="aspect-square rounded-lg bg-gray-900/50 flex items-center justify-center mb-2 overflow-hidden">
                    {attachment.type === 'IMAGE' && attachment.url ? (
                        <img
                            src={attachment.url}
                            alt={attachment.originalName}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <Icon className="w-8 h-8 text-gray-400" />
                    )}
                </div>

                {/* Name */}
                <p className="text-sm text-white truncate" title={attachment.originalName}>
                    {attachment.originalName}
                </p>
                <p className="text-xs text-gray-400">{attachment.sizeFormatted}</p>

                {/* Actions on hover */}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                    <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0 bg-gray-900/80"
                        onClick={onDownload}
                    >
                        <Download className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0 bg-gray-900/80 text-red-400 hover:text-red-300"
                        onClick={onDelete}
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                </div>
            </div>
        )
    }

    // List view
    return (
        <div className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-lg hover:bg-gray-800 transition-colors group">
            <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center border", colorClass)}>
                <Icon className="w-5 h-5" />
            </div>

            <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">{attachment.originalName}</p>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                    <span>{attachment.sizeFormatted}</span>
                    <span>•</span>
                    <span>{new Date(attachment.createdAt).toLocaleDateString()}</span>
                    {attachment.pageCount && <span>• {attachment.pageCount} pages</span>}
                </div>
            </div>

            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={onDownload}>
                    <Download className="w-4 h-4" />
                </Button>
                <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 w-8 p-0 text-red-400 hover:text-red-300"
                    onClick={onDelete}
                >
                    <Trash2 className="w-4 h-4" />
                </Button>
            </div>
        </div>
    )
}

export function AttachmentPanel({ threadId, isOpen, onClose }: AttachmentPanelProps) {
    const [searchTerm, setSearchTerm] = useState('')
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('list')
    const [activeTab, setActiveTab] = useState<'all' | 'images' | 'documents' | 'media'>('all')

    const {
        attachments,
        stats,
        isLoading,
        deleteAttachment,
        downloadAttachment
    } = useAttachments({ threadId, enabled: isOpen })

    // Filter attachments based on search and tab
    const filteredAttachments = useMemo(() => {
        let filtered = attachments

        // Filter by tab
        if (activeTab === 'images') {
            filtered = filtered.filter((a: Attachment) => a.type === 'IMAGE')
        } else if (activeTab === 'documents') {
            filtered = filtered.filter((a: Attachment) => a.type === 'DOCUMENT' || a.type === 'CODE')
        } else if (activeTab === 'media') {
            filtered = filtered.filter((a: Attachment) => a.type === 'AUDIO' || a.type === 'VIDEO')
        }

        // Filter by search
        if (searchTerm.trim()) {
            const term = searchTerm.toLowerCase()
            filtered = filtered.filter((a: Attachment) =>
                a.originalName.toLowerCase().includes(term) ||
                a.type.toLowerCase().includes(term)
            )
        }

        return filtered
    }, [attachments, activeTab, searchTerm])

    const handleDelete = async (attachment: Attachment) => {
        if (confirm(`Delete "${attachment.originalName}"?`)) {
            await deleteAttachment(attachment.id)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Panel */}
            <div className="relative ml-auto w-full max-w-md bg-white dark:bg-gray-900 border-l border-gray-700 flex flex-col animate-in slide-in-from-right duration-300">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-700">
                    <div className="flex items-center gap-3">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                            onClick={onClose}
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </Button>
                        <div>
                            <h2 className="text-lg font-semibold text-white">Media, Links and Docs</h2>
                            {stats && (
                                <p className="text-sm text-gray-400">
                                    {stats.totalCount} files • {stats.totalSizeFormatted}
                                </p>
                            )}
                        </div>
                    </div>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={onClose}>
                        <X className="w-5 h-5" />
                    </Button>
                </div>

                {/* Search and View Toggle */}
                <div className="p-4 flex items-center gap-2 border-b border-gray-800">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <Input
                            placeholder="Search files..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 bg-gray-800 border-gray-700"
                        />
                    </div>
                    <div className="flex border border-gray-700 rounded-lg overflow-hidden">
                        <Button
                            variant="ghost"
                            size="sm"
                            className={cn("h-9 w-9 p-0 rounded-none", viewMode === 'grid' && "bg-gray-700")}
                            onClick={() => setViewMode('grid')}
                        >
                            <Grid className="w-4 h-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className={cn("h-9 w-9 p-0 rounded-none", viewMode === 'list' && "bg-gray-700")}
                            onClick={() => setViewMode('list')}
                        >
                            <List className="w-4 h-4" />
                        </Button>
                    </div>
                </div>

                {/* Tabs */}
                <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)} className="flex-1 flex flex-col overflow-hidden">
                    <TabsList className="px-4 pt-2 bg-transparent border-b border-gray-800 rounded-none justify-start">
                        <TabsTrigger value="all" className="data-[state=active]:bg-gray-700">
                            All
                            {stats && stats.totalCount > 0 && (
                                <Badge variant="secondary" className="ml-1.5 h-5 px-1.5 text-xs">
                                    {stats.totalCount}
                                </Badge>
                            )}
                        </TabsTrigger>
                        <TabsTrigger value="images" className="data-[state=active]:bg-gray-700">
                            Images
                            {stats && stats.byType.images > 0 && (
                                <Badge variant="secondary" className="ml-1.5 h-5 px-1.5 text-xs">
                                    {stats.byType.images}
                                </Badge>
                            )}
                        </TabsTrigger>
                        <TabsTrigger value="documents" className="data-[state=active]:bg-gray-700">
                            Docs
                            {stats && (stats.byType.documents + stats.byType.code) > 0 && (
                                <Badge variant="secondary" className="ml-1.5 h-5 px-1.5 text-xs">
                                    {stats.byType.documents + stats.byType.code}
                                </Badge>
                            )}
                        </TabsTrigger>
                        <TabsTrigger value="media" className="data-[state=active]:bg-gray-700">
                            Media
                            {stats && (stats.byType.audio + stats.byType.video) > 0 && (
                                <Badge variant="secondary" className="ml-1.5 h-5 px-1.5 text-xs">
                                    {stats.byType.audio + stats.byType.video}
                                </Badge>
                            )}
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value={activeTab} className="flex-1 overflow-y-auto p-4 m-0">
                        {isLoading ? (
                            <div className="flex items-center justify-center h-32">
                                <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                            </div>
                        ) : filteredAttachments.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-32 text-gray-500">
                                <File className="w-12 h-12 mb-2 opacity-50" />
                                <p className="text-sm">
                                    {searchTerm ? 'No files match your search' : 'No files in this thread'}
                                </p>
                            </div>
                        ) : (
                            <div className={cn(
                                viewMode === 'grid'
                                    ? "grid grid-cols-2 gap-3"
                                    : "flex flex-col gap-2"
                            )}>
                                {filteredAttachments.map((attachment) => (
                                    <AttachmentCard
                                        key={attachment.id}
                                        attachment={attachment}
                                        viewMode={viewMode}
                                        onDownload={() => downloadAttachment(attachment)}
                                        onDelete={() => handleDelete(attachment)}
                                    />
                                ))}
                            </div>
                        )}
                    </TabsContent>
                </Tabs>

                {/* Stats Footer */}
                {stats && stats.totalCount > 0 && (
                    <div className="p-4 border-t border-gray-800 bg-gray-900/50">
                        <div className="grid grid-cols-4 gap-2 text-center">
                            {stats.byType.images > 0 && (
                                <div className="p-2 rounded-lg bg-pink-500/10">
                                    <p className="text-xs text-pink-400">{stats.byType.images} Images</p>
                                    <p className="text-[10px] text-gray-500">{stats.byTypeSizes.images}</p>
                                </div>
                            )}
                            {stats.byType.documents > 0 && (
                                <div className="p-2 rounded-lg bg-blue-500/10">
                                    <p className="text-xs text-blue-400">{stats.byType.documents} Docs</p>
                                    <p className="text-[10px] text-gray-500">{stats.byTypeSizes.documents}</p>
                                </div>
                            )}
                            {stats.byType.audio > 0 && (
                                <div className="p-2 rounded-lg bg-green-500/10">
                                    <p className="text-xs text-green-400">{stats.byType.audio} Audio</p>
                                    <p className="text-[10px] text-gray-500">{stats.byTypeSizes.audio}</p>
                                </div>
                            )}
                            {stats.byType.video > 0 && (
                                <div className="p-2 rounded-lg bg-purple-500/10">
                                    <p className="text-xs text-purple-400">{stats.byType.video} Video</p>
                                    <p className="text-[10px] text-gray-500">{stats.byTypeSizes.video}</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
