'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search, Loader2, MessageSquare, FileText, User, X, Filter } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'

interface SearchResult {
    id: string
    type: 'message' | 'file' | 'person'
    content: string
    createdAt: string
    threadId: string
    threadTitle: string
    sender: {
        name: string | null
        image: string | null
        email: string | null
    }
    role: string
}

interface SearchModalProps {
    isOpen: boolean
    onClose: () => void
    onSelectResult: (result: SearchResult) => void
}

export function SearchModal({ isOpen, onClose, onSelectResult }: SearchModalProps) {
    const [query, setQuery] = useState('')
    const [results, setResults] = useState<SearchResult[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [activeTab, setActiveTab] = useState<'messages' | 'files' | 'people'>('messages')
    const [debouncedQuery, setDebouncedQuery] = useState('')

    // Debounce search query
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedQuery(query)
        }, 300)
        return () => clearTimeout(timer)
    }, [query])

    // Perform search
    useEffect(() => {
        const search = async () => {
            if (!debouncedQuery || debouncedQuery.length < 2) {
                setResults([])
                return
            }

            setIsLoading(true)
            try {
                const response = await fetch(`/api/aioptimise/search?q=${encodeURIComponent(debouncedQuery)}&type=${activeTab}`)
                if (response.ok) {
                    const data = await response.json()
                    setResults(data.results || [])
                }
            } catch (error) {
                console.error('Search failed:', error)
            } finally {
                setIsLoading(false)
            }
        }

        search()
    }, [debouncedQuery, activeTab])

    // Clear query when modal closes
    useEffect(() => {
        if (!isOpen) {
            setQuery('')
            setResults([])
        }
    }, [isOpen])

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') {
            onClose()
        }
    }

    const insertFilter = (filter: string) => {
        setQuery(prev => `${prev} ${filter} `)
        // Focus input
        const input = document.getElementById('search-input')
        if (input) {
            input.focus()
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[600px] p-0 bg-white dark:bg-gray-900 border-gray-800 text-white gap-0 overflow-hidden">
                {/* Header */}
                <div className="p-4 border-b border-gray-800">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <Input
                            id="search-input"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search messages, files, or people..."
                            className="pl-9 bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-500 focus:border-indigo-500 focus:ring-indigo-500/20"
                            autoFocus
                            onKeyDown={handleKeyDown}
                        />
                        {query && (
                            <button
                                onClick={() => setQuery('')}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-white"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>

                    {/* Filters */}
                    <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1 scrollbar-hide">
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                            <Filter className="w-3 h-3" /> Filters:
                        </span>
                        <Badge
                            variant="outline"
                            className="cursor-pointer hover:bg-gray-800 border-gray-700 text-gray-400"
                            onClick={() => insertFilter('from:me')}
                        >
                            from:me
                        </Badge>
                        <Badge
                            variant="outline"
                            className="cursor-pointer hover:bg-gray-800 border-gray-700 text-gray-400"
                            onClick={() => insertFilter('in:general')}
                        >
                            in:channel
                        </Badge>
                        <Badge
                            variant="outline"
                            className="cursor-pointer hover:bg-gray-800 border-gray-700 text-gray-400"
                            onClick={() => insertFilter('has:file')}
                        >
                            has:file
                        </Badge>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-800 px-4">
                    <button
                        onClick={() => setActiveTab('messages')}
                        className={cn(
                            "px-4 py-3 text-sm font-medium border-b-2 transition-colors",
                            activeTab === 'messages'
                                ? "border-indigo-500 text-indigo-400"
                                : "border-transparent text-gray-400 hover:text-gray-300"
                        )}
                    >
                        Messages
                    </button>
                    <button
                        onClick={() => setActiveTab('files')}
                        className={cn(
                            "px-4 py-3 text-sm font-medium border-b-2 transition-colors",
                            activeTab === 'files'
                                ? "border-indigo-500 text-indigo-400"
                                : "border-transparent text-gray-400 hover:text-gray-300"
                        )}
                    >
                        Files
                    </button>
                    <button
                        onClick={() => setActiveTab('people')}
                        className={cn(
                            "px-4 py-3 text-sm font-medium border-b-2 transition-colors",
                            activeTab === 'people'
                                ? "border-indigo-500 text-indigo-400"
                                : "border-transparent text-gray-400 hover:text-gray-300"
                        )}
                    >
                        People
                    </button>
                </div>

                {/* Results */}
                <div className="h-[400px] overflow-y-auto p-2">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-500">
                            <Loader2 className="w-8 h-8 animate-spin mb-2" />
                            <p>Searching...</p>
                        </div>
                    ) : results.length > 0 ? (
                        <div className="space-y-1">
                            {results.map((result) => (
                                <div
                                    key={result.id}
                                    onClick={() => onSelectResult(result)}
                                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-800/50 cursor-pointer group transition-colors"
                                >
                                    <Avatar className="w-8 h-8 mt-1">
                                        <AvatarImage src={result.sender.image || undefined} />
                                        <AvatarFallback>{result.sender.name?.[0] || '?'}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-sm text-gray-200">
                                                    {result.sender.name || 'Unknown'}
                                                </span>
                                                <span className="text-xs text-gray-500">
                                                    in {result.threadTitle}
                                                </span>
                                            </div>
                                            <span className="text-xs text-gray-500">
                                                {formatDistanceToNow(new Date(result.createdAt), { addSuffix: true })}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-400 mt-1 line-clamp-2 group-hover:text-gray-300">
                                            {result.content}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : query ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-500">
                            <MessageSquare className="w-12 h-12 mb-2 opacity-20" />
                            <p>No results found for "{query}"</p>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-gray-500">
                            <Search className="w-12 h-12 mb-2 opacity-20" />
                            <p>Type to search...</p>
                            <div className="mt-4 flex gap-2 text-xs">
                                <code className="bg-gray-800 px-1.5 py-0.5 rounded">Cmd+K</code> to open
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-2 border-t border-gray-800 bg-gray-900/50 text-xs text-gray-500 flex justify-between px-4">
                    <span>
                        <strong className="text-gray-400">Enter</strong> to select
                    </span>
                    <span>
                        <strong className="text-gray-400">Esc</strong> to close
                    </span>
                </div>
            </DialogContent>
        </Dialog>
    )
}
