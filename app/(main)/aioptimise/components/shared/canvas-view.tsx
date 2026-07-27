import React, { useState } from 'react'
import { Edit, FileText, Save, X, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import ReactMarkdown from 'react-markdown'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface CanvasViewProps {
    content: string | null
    threadId: string
    onSave: (newContent: string) => Promise<void>
}

export function CanvasView({ content, threadId, onSave }: CanvasViewProps) {
    const [isEditing, setIsEditing] = useState(false)
    const [editValue, setEditValue] = useState(content || '')
    const [isSaving, setIsSaving] = useState(false)

    // Update local state if content property changes externally
    React.useEffect(() => {
        if (!isEditing) {
            setEditValue(content || '')
        }
    }, [content, isEditing])

    const handleSave = async () => {
        if (!editValue.trim() && !content) return // Don't save empty if it was already empty

        try {
            setIsSaving(true)
            await onSave(editValue)
            setIsEditing(false)
            toast.success('Canvas updated successfully')
        } catch (error) {
            console.error('Failed to update canvas:', error)
            toast.error('Failed to update canvas')
        } finally {
            setIsSaving(false)
        }
    }

    const handleCancel = () => {
        setEditValue(content || '')
        setIsEditing(false)
    }

    if (isEditing) {
        return (
            <div className="flex-1 h-full p-6">
                <div className="max-w-4xl mx-auto bg-gray-800/30 rounded-xl border border-gray-700/50 p-8 min-h-[500px] flex flex-col">
                    <div className="flex items-center justify-between mb-6 border-b border-gray-700/50 pb-4">
                        <h2 className="text-2xl font-semibold text-white">Edit Canvas</h2>
                        <div className="flex gap-2">
                            <Button variant="ghost" size="sm" onClick={handleCancel} disabled={isSaving}>
                                <X className="w-4 h-4 mr-2" />
                                Cancel
                            </Button>
                            <Button size="sm" onClick={handleSave} disabled={isSaving} className="bg-indigo-600 hover:bg-indigo-700">
                                {isSaving ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save className="w-4 h-4 mr-2" />
                                        Save Changes
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                    <Textarea
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="flex-1 min-h-[400px] bg-gray-900/50 border-gray-700 font-mono text-sm resize-none focus:ring-0"
                        placeholder="# Project Title\n\nStart writing your canvas content here..."
                    />
                    <div className="mt-2 text-xs text-gray-400">
                        Supports Markdown formatting
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="flex-1 h-full p-6">
            <div className="max-w-4xl mx-auto bg-gray-800/30 rounded-xl border border-gray-700/50 p-8 min-h-[500px]">
                <div className="flex items-center justify-between mb-6 border-b border-gray-700/50 pb-4">
                    <h2 className="text-2xl font-semibold text-white">Channel Canvas</h2>
                    <Button variant="outline" size="sm" className="gap-2" onClick={() => setIsEditing(true)}>
                        <Edit className="w-4 h-4" />
                        Edit Canvas
                    </Button>
                </div>
                <div className="prose prose-invert max-w-none">
                    {content ? (
                        <ReactMarkdown>{content}</ReactMarkdown>
                    ) : (
                        <div className="text-center py-20 text-gray-500">
                            <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium">This canvas is empty</p>
                            <p className="text-sm">Use this space to document project details, links, and important information.</p>
                            <Button variant="link" className="mt-2 text-indigo-400" onClick={() => setIsEditing(true)}>
                                Start writing
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
