'use client'

import React, { useState, useEffect } from 'react'
import { format } from 'date-fns'
import {
    Bookmark,
    Trash2,
    Clock,
    CheckCircle2,
    Circle,
    MessageSquare,
    ArrowRight,
    Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface SavedMessage {
    id: string
    messageId: string
    savedAt: string
    reminderAt: string | null
    note: string | null
    isCompleted: boolean
    message: {
        content: string
        role: string
        createdAt: string
    }
}

interface SavedItemsViewProps {
    isOpen: boolean
    onOpenChange: (open: boolean) => void
    onNavigateToMessage: (messageId: string) => void
}

export function SavedItemsView({ isOpen, onOpenChange, onNavigateToMessage }: SavedItemsViewProps) {
    const [savedMessages, setSavedMessages] = useState<SavedMessage[]>([])
    const [isLoading, setIsLoading] = useState(false)

    const fetchSavedMessages = async () => {
        setIsLoading(true)
        try {
            const response = await fetch('/api/users/saved-messages')
            if (response.ok) {
                const data = await response.json()
                setSavedMessages(data)
            } else {
                toast.error('Failed to load saved messages')
            }
        } catch (error) {
            console.error('Error fetching saved messages:', error)
            toast.error('Failed to load saved messages')
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        if (isOpen) {
            fetchSavedMessages()
        }
    }, [isOpen])

    const handleUnsave = async (id: string) => {
        try {
            const response = await fetch(`/api/users/saved-messages/${id}`, {
                method: 'DELETE'
            })

            if (response.ok) {
                setSavedMessages(prev => prev.filter(msg => msg.id !== id))
                toast.success('Message removed from saved items')
            } else {
                toast.error('Failed to remove message')
            }
        } catch (error) {
            console.error('Error removing saved message:', error)
            toast.error('Failed to remove message')
        }
    }

    const handleToggleComplete = async (id: string, currentStatus: boolean) => {
        try {
            const response = await fetch(`/api/users/saved-messages/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isCompleted: !currentStatus })
            })

            if (response.ok) {
                setSavedMessages(prev => prev.map(msg =>
                    msg.id === id ? { ...msg, isCompleted: !currentStatus } : msg
                ))
            }
        } catch (error) {
            console.error('Error updating status:', error)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] h-[80vh] flex flex-col bg-gray-950 border-gray-800 text-gray-200 p-0 gap-0">
                <DialogHeader className="p-6 pb-4 border-b border-gray-800">
                    <DialogTitle className="flex items-center gap-2 text-xl">
                        <Bookmark className="w-5 h-5 text-purple-400" />
                        Saved Items & Reminders
                    </DialogTitle>
                    <DialogDescription className="text-gray-400">
                        Manage your saved messages and reminders
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="flex-1 p-6">
                    {isLoading ? (
                        <div className="flex items-center justify-center h-40">
                            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                        </div>
                    ) : savedMessages.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            <Bookmark className="w-12 h-12 mx-auto mb-4 opacity-20" />
                            <p>No saved items yet</p>
                            <p className="text-sm mt-2">Save messages to read them later or set reminders</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {savedMessages.map((item) => (
                                <div
                                    key={item.id}
                                    className={cn(
                                        "group relative p-4 rounded-lg border border-gray-800 bg-gray-900/50 hover:bg-white dark:bg-gray-900 transition-colors",
                                        item.isCompleted && "opacity-60"
                                    )}
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Badge variant="outline" className="text-xs bg-gray-950/50 border-gray-700">
                                                    {item.message.role === 'user' ? 'You' : 'AI'}
                                                </Badge>
                                                <span className="text-xs text-gray-500">
                                                    {format(new Date(item.savedAt), 'MMM d, h:mm a')}
                                                </span>
                                                {item.reminderAt && (
                                                    <Badge
                                                        variant="secondary"
                                                        className={cn(
                                                            "text-xs gap-1",
                                                            new Date(item.reminderAt) < new Date() && !item.isCompleted ? "bg-red-500/10 text-red-400" : "bg-blue-500/10 text-blue-400"
                                                        )}
                                                    >
                                                        <Clock className="w-3 h-3" />
                                                        {format(new Date(item.reminderAt), 'MMM d, h:mm a')}
                                                    </Badge>
                                                )}
                                            </div>

                                            <p className="text-sm text-gray-300 line-clamp-3 mb-3 font-mono bg-gray-950/30 p-2 rounded">
                                                {item.message.content}
                                            </p>

                                            {item.note && (
                                                <div className="text-xs text-gray-400 italic border-l-2 border-gray-700 pl-2 mb-2">
                                                    Note: {item.note}
                                                </div>
                                            )}

                                            <div className="flex items-center gap-2 mt-2">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-7 text-xs gap-1 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
                                                    onClick={() => {
                                                        onNavigateToMessage(item.messageId)
                                                        onOpenChange(false)
                                                    }}
                                                >
                                                    <ArrowRight className="w-3 h-3" />
                                                    Go to message
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            {item.reminderAt && (
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className={cn(
                                                        "h-8 w-8",
                                                        item.isCompleted ? "text-green-400" : "text-gray-400 hover:text-green-400"
                                                    )}
                                                    onClick={() => handleToggleComplete(item.id, item.isCompleted)}
                                                >
                                                    {item.isCompleted ? (
                                                        <CheckCircle2 className="w-5 h-5" />
                                                    ) : (
                                                        <Circle className="w-5 h-5" />
                                                    )}
                                                </Button>
                                            )}

                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-gray-500 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={() => handleUnsave(item.id)}
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}
