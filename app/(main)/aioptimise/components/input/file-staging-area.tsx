'use client'

import React from 'react'
import { X, FileText, Image as ImageIcon, Loader2, AlertCircle, Eye, RefreshCw } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Attachment } from '../../types'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

interface FileStagingAreaProps {
    attachments: Attachment[]
    onRemove: (id: string) => void
    onRetry?: (id: string) => void
    uploadProgress?: { [key: string]: number }
    disabled?: boolean
}

export function FileStagingArea({
    attachments,
    onRemove,
    onRetry,
    uploadProgress = {},
    disabled
}: FileStagingAreaProps) {
    if (attachments.length === 0) return null

    return (
        <div className="px-4 pb-2">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                <AnimatePresence mode="popLayout">
                    {attachments.map((file) => {
                        const progress = uploadProgress[file.id] ?? (file.uploadProgress || 0)
                        const isUploading = progress < 100 && !file.id.startsWith('error-')
                        const isError = file.id.startsWith('error-') || (file as any).error
                        const isImage = file.type === 'image' || file.mimeType?.startsWith('image/')

                        return (
                            <motion.div
                                key={file.id}
                                layout
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                className={cn(
                                    "relative group rounded-xl border overflow-hidden transition-all",
                                    isError
                                        ? "bg-red-500/5 border-red-500/20"
                                        : "bg-gray-800/40 border-gray-700/50 hover:border-gray-600 hover:bg-gray-800/60"
                                )}
                            >
                                {/* File Preview Content */}
                                <div className="p-3 flex items-start gap-3">
                                    {/* Icon / Thumbnail */}
                                    <div className="relative shrink-0 w-10 h-10 rounded-lg overflow-hidden bg-white dark:bg-gray-900 border border-gray-700 flex items-center justify-center">
                                        {isImage && file.url ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                src={file.url}
                                                alt={file.name}
                                                className="w-full h-full object-cover opacity-80"
                                            />
                                        ) : (
                                            <div className={cn(
                                                "p-2 rounded-lg",
                                                isError ? "bg-red-500/10 text-red-400" : "bg-indigo-500/10 text-indigo-400"
                                            )}>
                                                {isError ? <AlertCircle className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                                            </div>
                                        )}

                                        {/* Status Overlay for Uploading */}
                                        {isUploading && (
                                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[1px]">
                                                <span className="text-[10px] font-bold text-white tabular-nums">
                                                    {progress}%
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0 flex flex-col justify-center h-10">
                                        <p className={cn(
                                            "text-xs font-medium truncate leading-tight",
                                            isError ? "text-red-300" : "text-gray-200"
                                        )}>
                                            {file.name}
                                        </p>
                                        <p className="text-[10px] text-gray-500 truncate mt-0.5">
                                            {file.size ? (file.size / 1024).toFixed(0) + ' KB' : 'Unknown size'}
                                        </p>
                                    </div>
                                </div>

                                {/* Progress Bar (Bottom) */}
                                {isUploading && (
                                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-800">
                                        <motion.div
                                            className="h-full bg-indigo-500"
                                            initial={{ width: 0 }}
                                            animate={{ width: `${progress}%` }}
                                            transition={{ duration: 0.2 }}
                                        />
                                    </div>
                                )}

                                {/* Hover Actions Overlay */}
                                <div className={cn(
                                    "absolute top-1 right-1 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity",
                                    // Always show on error so user can retry/remove
                                    isError && "opacity-100"
                                )}>
                                    {file.url && !isError && (
                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() => window.open(file.url, '_blank')}
                                                        className="h-6 w-6 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-sm border border-white/10"
                                                    >
                                                        <Eye className="w-3 h-3" />
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent>Preview</TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    )}

                                    {isError && onRetry && (
                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() => onRetry(file.id)}
                                                        className="h-6 w-6 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white border border-gray-600"
                                                    >
                                                        <RefreshCw className="w-3 h-3" />
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent>Retry Upload</TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    )}

                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    onClick={() => onRemove(file.id)}
                                                    disabled={disabled}
                                                    className="h-6 w-6 rounded-full bg-black/40 hover:bg-red-500/80 text-white hover:text-white backdrop-blur-sm border border-white/10"
                                                >
                                                    <X className="w-3 h-3" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent>Remove</TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                </div>

                            </motion.div>
                        )
                    })}
                </AnimatePresence>
            </div>
        </div>
    )
}
