'use client'

import React, { memo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    X, Loader2, Check, Share2, Copy, Plus, Leaf, Key
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { Provider } from '@/lib/core/api-key.service'

interface InfoPanelProps {
    isOpen: boolean
    onClose: () => void

    // Usage limits
    limits: {
        dailyUsed: number
        dailyLimit: number
        monthlyUsed: number
        monthlyLimit: number
    }

    // Current session stats
    currentCost: number
    currentCo2: number
    messagesCount: number
    selectedModelName: string
    selectedMode: string

    // Connection
    pusherConnected: boolean
    isLoading: boolean
    isStreaming: boolean

    // Collaborators
    onlineUsers: Array<{
        userId: string
        userName: string
        userImage?: string
        status: string
    }>

    // API keys
    hasValidKey: (provider: Provider) => boolean
    getProviderIcon: (provider: string, className?: string) => React.ReactNode

    // Actions
    onShare: () => void
    onCopyAll: () => void
    onNewThread: () => void

    // Current thread
    hasCurrentThread: boolean
    hasMessages: boolean
}

const PROVIDERS = ['openai', 'claude', 'gemini', 'grok', 'perplexity', 'cohere', 'mistral'] as const

function InfoPanelContent({
    isOpen,
    onClose,
    limits,
    currentCost,
    currentCo2,
    messagesCount,
    selectedModelName,
    selectedMode,
    pusherConnected,
    isLoading,
    isStreaming,
    onlineUsers,
    hasValidKey,
    getProviderIcon,
    onShare,
    onCopyAll,
    onNewThread,
    hasCurrentThread,
    hasMessages,
}: InfoPanelProps) {
    const isActive = isLoading || isStreaming

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 256, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    className="bg-gray-900/95 backdrop-blur-xl border-l border-gray-800 flex flex-col overflow-hidden whitespace-nowrap"
                >
                    <div className="w-64 flex flex-col h-full">
                        {/* Header */}
                        <div className="p-4 border-b border-gray-800">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-lg font-semibold text-white">Dashboard</h3>
                                <button
                                    onClick={onClose}
                                    className="p-1 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition-colors"
                                    title="Close Dashboard"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Connection Status */}
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-800/50 rounded-lg border border-gray-700/50">
                                <div className={cn("w-2 h-2 rounded-full animate-pulse", pusherConnected ? "bg-green-500" : "bg-red-500")} />
                                <span className="text-xs text-gray-400">
                                    {pusherConnected ? 'Realtime Active' : 'Connecting...'}
                                </span>
                            </div>

                            {/* Usage Statistics */}
                            <div className="space-y-3 mt-3">
                                {/* Daily Usage */}
                                <div>
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-xs text-gray-400 flex items-center gap-1">
                                            Daily Usage
                                            {isActive && <Loader2 className="w-3 h-3 animate-spin text-indigo-400" />}
                                        </span>
                                        <span className="text-xs text-gray-300">
                                            {(limits.dailyUsed + currentCost).toFixed(2)}/{limits.dailyLimit}
                                        </span>
                                    </div>
                                    <div className="relative">
                                        <Progress
                                            value={((limits.dailyUsed + currentCost) / limits.dailyLimit) * 100}
                                            className={cn("h-2 transition-all duration-300", isActive && "animate-pulse")}
                                        />
                                    </div>
                                </div>

                                {/* Monthly Cost */}
                                <div>
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-xs text-gray-400 flex items-center gap-1">
                                            Monthly Cost
                                            {isActive && <Loader2 className="w-3 h-3 animate-spin text-indigo-400" />}
                                        </span>
                                        <span className="text-xs text-gray-300">
                                            ${(limits.monthlyUsed + currentCost).toFixed(2)}/${limits.monthlyLimit}
                                        </span>
                                    </div>
                                    <div className="relative">
                                        <Progress
                                            value={((limits.monthlyUsed + currentCost) / limits.monthlyLimit) * 100}
                                            className={cn("h-2 transition-all duration-300", isActive && "animate-pulse")}
                                        />
                                    </div>
                                </div>

                                {/* Daily CO2 */}
                                <div>
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-xs text-gray-400 flex items-center gap-1">
                                            <Leaf className="w-3 h-3 text-green-400" />
                                            Daily CO₂
                                            {isActive && <Loader2 className="w-3 h-3 animate-spin text-green-400" />}
                                        </span>
                                        <span className="text-xs text-green-300">
                                            {currentCo2 < 1
                                                ? `${(currentCo2 * 1000).toFixed(0)}mg`
                                                : currentCo2 < 1000
                                                    ? `${currentCo2.toFixed(1)}g`
                                                    : `${(currentCo2 / 1000).toFixed(2)}kg`
                                            }
                                        </span>
                                    </div>
                                    <div className="relative">
                                        <Progress
                                            value={Math.min((currentCo2 / 100) * 100, 100)}
                                            className={cn("h-2 transition-all duration-300 [&>div]:bg-green-500", isActive && "animate-pulse")}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Current Session Stats */}
                        <div className="p-4 border-b border-gray-800">
                            <h4 className="text-sm font-medium text-white mb-3">Current Session</h4>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-gray-400">Messages</span>
                                    <span className="text-xs text-white">{messagesCount}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-gray-400">Cost</span>
                                    <span className="text-xs text-white">${currentCost.toFixed(4)}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-gray-400">Model</span>
                                    <span className="text-xs text-white">{selectedModelName}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-gray-400">Mode</span>
                                    <span className="text-xs text-white capitalize">{selectedMode}</span>
                                </div>
                            </div>
                        </div>

                        {/* Active Collaborators */}
                        {onlineUsers?.length > 0 && (
                            <div className="p-4 border-b border-gray-800">
                                <h4 className="text-sm font-medium text-white mb-3">
                                    Active Collaborators ({onlineUsers.length})
                                </h4>
                                <div className="space-y-2">
                                    {onlineUsers.slice(0, 3).map((collaborator) => (
                                        <div key={collaborator.userId} className="flex items-center gap-2">
                                            <div className="relative">
                                                <Avatar className="h-6 w-6">
                                                    <AvatarImage src={collaborator.userImage} />
                                                    <AvatarFallback>{collaborator.userName[0]}</AvatarFallback>
                                                </Avatar>
                                                <div className={cn(
                                                    "absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-gray-800",
                                                    collaborator.status === 'active' ? "bg-green-500" : "bg-gray-500"
                                                )} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-white truncate">
                                                    {collaborator.userName}
                                                </p>
                                                <p className="text-xs text-gray-400 truncate">
                                                    {collaborator.status === 'active' ? 'Online' : 'Away'}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* API Key Status */}
                        <div className="p-4 border-b border-gray-800">
                            <h4 className="text-sm font-medium text-white mb-3">API Keys</h4>
                            <div className="space-y-2">
                                {PROVIDERS.map((provider) => (
                                    <div key={provider} className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            {getProviderIcon(provider, "w-4 h-4")}
                                            <span className="text-xs text-gray-400 capitalize">{provider}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            {hasValidKey(provider as Provider) ? (
                                                <Check className="w-3 h-3 text-green-500" />
                                            ) : (
                                                <X className="w-3 h-3 text-red-500" />
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="p-4">
                            <h4 className="text-sm font-medium text-white mb-3">Quick Actions</h4>
                            <div className="space-y-2">
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    className="w-full justify-start h-8 text-xs"
                                    onClick={onShare}
                                    disabled={!hasCurrentThread}
                                >
                                    <Share2 className="w-3 h-3 mr-2" />
                                    Share Conversation
                                </Button>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    className="w-full justify-start h-8 text-xs"
                                    onClick={onCopyAll}
                                    disabled={!hasMessages}
                                >
                                    <Copy className="w-3 h-3 mr-2" />
                                    Copy All Messages
                                </Button>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    className="w-full justify-start h-8 text-xs"
                                    onClick={onNewThread}
                                >
                                    <Plus className="w-3 h-3 mr-2" />
                                    New Conversation
                                </Button>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}

export const InfoPanel = memo(InfoPanelContent)
