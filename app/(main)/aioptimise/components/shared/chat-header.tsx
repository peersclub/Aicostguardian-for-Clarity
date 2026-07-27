import React from 'react'
import {
    ChevronLeft, Menu, DollarSign, Leaf, MessageSquare, ChevronDown, Check, Settings,
    Users, Minimize2, ChevronRight, Paperclip
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'
import { CollaborationPresence } from '../collaboration/collaboration-presence'
import { ConnectionStatus } from '../collaboration/connection-status'
import { MODES } from '../../constants'
import { Thread } from '../../types'
import { Skeleton } from '@/components/ui/skeleton'
import { BounceTap } from '@/components/ui/animations'

interface ChatHeaderProps {
    sidebarOpen: boolean
    setSidebarOpen: (open: boolean) => void
    isLoadingThread: boolean
    currentThread?: Thread
    activeTab: 'chat' | 'canvas'
    setActiveTab: (tab: 'chat' | 'canvas') => void
    user: any
    memoizedCollaborators: any[]
    pusherConnected: boolean
    onlineUsers: any[]
    connectionError: string | null
    selectedMode: string
    setSelectedMode: (mode: string) => void
    projectDropdownOpen: boolean
    setProjectDropdownOpen: (open: boolean) => void
    setShowProjectSettings: (show: boolean) => void
    setHuddleManagerOpen: (open: boolean) => void
    setContextViewerOpen: (open: boolean) => void
    setThreadManagementOpen: (open: boolean) => void
    setInfoPanelOpen: (open: boolean) => void
    setAttachmentPanelOpen: (open: boolean) => void
    attachmentCount?: number
    infoPanelOpen: boolean
}

export function ChatHeader({
    sidebarOpen,
    setSidebarOpen,
    isLoadingThread,
    currentThread,
    activeTab,
    setActiveTab,
    user,
    memoizedCollaborators,
    pusherConnected,
    onlineUsers,
    connectionError,
    selectedMode,
    setSelectedMode,
    projectDropdownOpen,
    setProjectDropdownOpen,
    setShowProjectSettings,
    setHuddleManagerOpen,
    setContextViewerOpen,
    setThreadManagementOpen,
    setInfoPanelOpen,
    setAttachmentPanelOpen,
    attachmentCount,
    infoPanelOpen
}: ChatHeaderProps) {
    return (
        <div className="h-16 bg-gray-900/50 backdrop-blur-sm border-b border-gray-800 flex items-center justify-between px-4 flex-shrink-0">
            <div className="flex items-center gap-3 min-w-0 flex-1 mr-4">
                <BounceTap>
                    <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="text-gray-400 hover:text-white flex-shrink-0 z-50 bg-gray-800/50 hover:bg-gray-700"
                        title={sidebarOpen ? "Close sidebar" : "Open sidebar"}
                    >
                        {sidebarOpen ? <ChevronLeft className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </Button>
                </BounceTap>
                <div className="min-w-0">
                    {isLoadingThread && !currentThread ? (
                        /* Header loading skeleton */
                        <div className="space-y-1">
                            <Skeleton className="h-4 w-48" />
                            <Skeleton className="h-3 w-32" />
                        </div>
                    ) : (
                        <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                                <h1 className="text-base font-semibold text-white truncate">
                                    {currentThread ? currentThread.title : 'Select or create a conversation'}
                                </h1>
                                {currentThread?.topic && (
                                    <span className="text-xs text-gray-400 truncate max-w-[300px] border-l border-gray-700 pl-2">
                                        {currentThread.topic}
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-3">
                                {currentThread && currentThread.lastMessageAt && (
                                    <p className="text-xs text-gray-400 truncate">
                                        Last updated {formatDistanceToNow(new Date(currentThread.lastMessageAt), { addSuffix: true })}
                                    </p>
                                )}
                                {currentThread && currentThread.co2EmissionsGrams !== undefined && currentThread.co2EmissionsGrams > 0 && (
                                    <span className="text-xs text-blue-400 flex items-center gap-1">
                                        <Leaf className="w-3 h-3" />
                                        {currentThread.co2EmissionsGrams.toFixed(2)}g CO₂
                                    </span>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Tab Switcher (Chat / Canvas) */}
                {currentThread && (
                    <div className="flex items-center bg-gray-800/50 rounded-lg p-1 mr-4">
                        <button
                            className={cn(
                                "px-3 py-1 text-xs font-medium rounded-md transition-colors",
                                activeTab === 'chat' ? "bg-indigo-600 text-white" : "text-gray-400 hover:text-white"
                            )}
                            onClick={() => setActiveTab('chat')}
                        >
                            Chat
                        </button>
                        <button
                            className={cn(
                                "px-3 py-1 text-xs font-medium rounded-md transition-colors",
                                activeTab === 'canvas' ? "bg-indigo-600 text-white" : "text-gray-400 hover:text-white"
                            )}
                            onClick={() => setActiveTab('canvas')}
                        >
                            Canvas
                        </button>
                    </div>
                )}

                <div className="flex items-center gap-2 flex-shrink-0">
                    {/* Collaboration Presence */}
                    {currentThread && (
                        <CollaborationPresence
                            threadId={currentThread?.id || ''}
                            currentUserId={user.id}
                            collaborators={memoizedCollaborators}
                            isConnected={pusherConnected}
                            showNames={true}
                            maxVisible={3}
                        />
                    )}

                    {/* Connection Status Indicator */}
                    <ConnectionStatus
                        isConnected={pusherConnected}
                        redisEnabled={true}
                        onlineUsersCount={onlineUsers.length}
                        error={connectionError}
                        showDetails={true} // Set to true for detailed view
                        className="ml-2"
                    />

                    {/* Mode Selector */}
                    <DropdownMenu>
                        <BounceTap>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="flex items-center gap-2 hover:bg-gray-800/50 hover:text-gray-200 data-[state=open]:bg-gray-800/50"
                                >
                                    {React.createElement(MODES.find(m => m.id === selectedMode)?.icon || MessageSquare, {
                                        className: cn("w-4 h-4", MODES.find(m => m.id === selectedMode)?.color)
                                    })}
                                    <span className="hidden md:inline">{MODES.find(m => m.id === selectedMode)?.label}</span>
                                    <ChevronDown className="w-3 h-3" />
                                </Button>
                            </DropdownMenuTrigger>
                        </BounceTap>
                        <DropdownMenuContent align="end" className="w-64">
                            {MODES.map((mode) => (
                                <DropdownMenuItem
                                    key={mode.id}
                                    onClick={() => setSelectedMode(mode.id)}
                                    className="p-3"
                                >
                                    <div className="flex items-start gap-3 w-full">
                                        <mode.icon className={cn("w-4 h-4 mt-0.5", mode.color)} />
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-medium">{mode.label}</span>
                                                {selectedMode === mode.id && (
                                                    <Check className="w-3 h-3 text-blue-400" />
                                                )}
                                            </div>
                                            <span className="text-xs text-gray-400">{mode.description}</span>
                                        </div>
                                    </div>
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Consolidated Actions Menu */}
                    {currentThread && (
                        <DropdownMenu>
                            <BounceTap>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="flex items-center gap-1.5 text-gray-300 hover:bg-gray-800/50 hover:text-gray-200"
                                    >
                                        <Settings className="w-4 h-4" />
                                        <ChevronDown className="w-3 h-3" />
                                    </Button>
                                </DropdownMenuTrigger>
                            </BounceTap>
                            <DropdownMenuContent align="end" className="w-48">
                                <DropdownMenuItem onClick={() => setShowProjectSettings(true)}>
                                    <Settings className="w-4 h-4 mr-2" />
                                    Project Settings
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setAttachmentPanelOpen(true)}>
                                    <Paperclip className="w-4 h-4 mr-2" />
                                    Attachments
                                    {attachmentCount && attachmentCount > 0 && (
                                        <span className="ml-auto text-xs text-gray-400">{attachmentCount}</span>
                                    )}
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setHuddleManagerOpen(true)}>
                                    <Users className="w-4 h-4 mr-2" />
                                    Start Huddle
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setContextViewerOpen(true)}>
                                    <Minimize2 className="w-4 h-4 mr-2" />
                                    Compress Context
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setThreadManagementOpen(true)}>
                                    <Settings className="w-4 h-4 mr-2" />
                                    Thread Settings
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}

                    {/* Dashboard Toggle - Only when panel is open */}
                    {infoPanelOpen && (
                        <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => setInfoPanelOpen(false)}
                            className="text-gray-400 hover:text-white bg-gray-800/50 hover:bg-gray-700"
                            title="Close dashboard"
                        >
                            <ChevronRight className="h-5 w-5" />
                        </Button>
                    )}
                </div>
            </div>
        </div>
    )
}
