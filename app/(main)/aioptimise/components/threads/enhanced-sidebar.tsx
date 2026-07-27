'use client'

import React, { useState, useEffect, useMemo, useCallback, memo } from 'react'
import { formatDistanceToNow } from 'date-fns'
import {
  MessageSquare, FileText, Star, Globe, Settings, Plus, Search,
  ChevronDown, ChevronRight, Users, Headphones, Archive, Bell,
  Clock, Hash, User, Bot, ExternalLink, AlertTriangle, Edit, MoreVertical, Trash2,
  Pin, Minimize2, Share2, Copy, Eye, EyeOff, Folder, Bookmark, X
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useSession } from 'next-auth/react'
import { ThreadCreationDialog } from './thread-creation-dialog'
import { ThreadManagementDialog } from './thread-management-dialog'
import { ThreadActionConfirmation } from './thread-action-confirmation'
import { ThreadListSkeleton } from '@/components/ui/skeleton'
import { HoverScale } from '@/components/ui/animations'
import { toast } from 'sonner'

interface Thread {
  id: string
  title: string
  description?: string | null
  isArchived?: boolean
  isPinned?: boolean
  isStarred?: boolean
  isShared?: boolean
  shareId?: string | null
  threadType?: 'STANDARD' | 'DIRECT' | 'CHANNEL' | 'HUDDLE' | 'EXTERNAL' | 'PROJECT'
  hasExternalUsers?: boolean
  lastMessageAt?: string | null
  messageCount?: number
  totalCost?: number
  sharedWithEmails?: string[]
  collaborators?: any[] | null
  sectionId?: string | null
  isForwardingAllowed?: boolean
  unreadCount?: number
}

interface Draft {
  id: string
  content: string
  threadId?: string
  createdAt: string
  updatedAt: string
  reminderAt?: string
}

interface Section {
  id: string
  name: string
  order: number
}

interface EnhancedSidebarProps {
  threads: Thread[]
  drafts: Draft[]
  sections?: Section[]
  currentThread?: Thread
  isOpen: boolean
  isLoading?: boolean
  onThreadSelect: (threadId: string) => void
  onCreateThread: () => void
  onCreateThreadType?: (threadType: string | any, title?: string) => Promise<any>
  onToggleStar: (threadId: string) => void
  organizationMembers: any[]
  className?: string
  onUpdateThread?: (threadId: string, updates: any) => Promise<void>
  onInviteMember?: (threadId: string, memberId: string, role: string) => Promise<void>
  onRemoveMember?: (threadId: string, memberId: string) => Promise<void>
  onArchiveThread?: (threadId: string) => Promise<void>
  onDeleteThread?: (threadId: string) => Promise<void>
  onPinThread?: (threadId: string) => Promise<void>
  onUnpinThread?: (threadId: string) => Promise<void>
  onShareThread?: (threadId: string) => Promise<{ shareUrl: string }>
  onUnshareThread?: (threadId: string) => Promise<void>
  onMarkAsUnread?: (threadId: string) => Promise<void>
  onThreadHover?: (threadId: string) => void
  onlineUsersCount?: number
  isWebSocketConnected?: boolean
  onGlobalSearch?: () => void
  onSetStatus?: () => void
  onOpenSavedItems?: () => void
  onClose?: () => void
  isMobile?: boolean
}

// Minimal time format function
const formatTimeMinimal = (date: Date): string => {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)
  const diffWeek = Math.floor(diffDay / 7)
  const diffMonth = Math.floor(diffDay / 30)
  const diffYear = Math.floor(diffDay / 365)

  if (diffSec < 60) return 'now'
  if (diffMin < 60) return `${diffMin}m`
  if (diffHour < 24) return `${diffHour}h`
  if (diffDay < 7) return `${diffDay}d`
  if (diffWeek < 4) return `${diffWeek}w`
  if (diffMonth < 12) return `${diffMonth}mo`
  return `${diffYear}y`
}

const getThreadIcon = (thread: Thread) => {
  switch (thread.threadType) {
    case 'DIRECT':
      return <User className="w-4 h-4" />
    case 'CHANNEL':
      return <Hash className="w-4 h-4" />
    case 'HUDDLE':
      return <Headphones className="w-4 h-4" />
    case 'EXTERNAL':
      return <ExternalLink className="w-4 h-4" />
    default:
      return <MessageSquare className="w-4 h-4" />
  }
}

interface ThreadItemProps {
  thread: Thread
  currentThread: Thread | undefined
  onThreadSelect: (id: string) => void
  onThreadHover: ((id: string) => void) | undefined
  onToggleStar: ((id: string) => void) | undefined
  onPinThread: ((id: string) => Promise<void>) | undefined
  onUnpinThread: ((id: string) => Promise<void>) | undefined
  onShareThread: ((id: string) => Promise<any>) | undefined
  onManageThread: (thread: Thread) => void
  onArchiveThread: (id: string) => void
  onDeleteThread: (id: string) => void
  onMarkAsUnread?: (id: string) => Promise<void>
}

const ThreadItem = React.memo(({
  thread,
  currentThread,
  onThreadSelect,
  onThreadHover,
  onToggleStar,
  onPinThread,
  onUnpinThread,
  onShareThread,
  onManageThread,
  onArchiveThread,
  onDeleteThread,
  onMarkAsUnread
}: ThreadItemProps) => (
  <div
    className={cn(
      "group relative flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors",
      currentThread?.id === thread.id
        ? "bg-gradient-to-r from-indigo-900/30 to-purple-900/30 border border-indigo-500/20"
        : "hover:bg-gray-800/30 border border-transparent"
    )}
    onClick={() => onThreadSelect(thread.id)}
    onMouseEnter={() => onThreadHover?.(thread.id)}
  >
    <div className="flex items-center gap-2 flex-1 min-w-0">
      {getThreadIcon(thread)}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={cn(
            "text-sm text-white truncate transition-colors",
            (thread.unreadCount && thread.unreadCount > 0) ? "font-bold" : "font-medium"
          )}>
            {thread.title}
          </span>
          {thread.isPinned && (
            <Pin className="w-3 h-3 text-blue-400" />
          )}
          {thread.isStarred && (
            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
          )}
          {thread.hasExternalUsers && (
            <ExternalLink className="w-3 h-3 text-amber-400" />
          )}
          {thread.unreadCount && thread.unreadCount > 0 && (
            <Badge variant="destructive" className="h-4 px-1 text-[10px] min-w-[1.25rem] justify-center ml-1">
              {thread.unreadCount}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span>{thread.unreadCount ?? 0} unread</span>
          {thread.lastMessageAt && (
            <>
              <span className="text-gray-600">•</span>
              <span>{formatTimeMinimal(new Date(thread.lastMessageAt))}</span>
            </>
          )}
        </div>
      </div>
    </div>
    {/* Dropdown button - always visible on hover or when open */}
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          onClick={(e) => e.stopPropagation()}
          className="h-6 w-6 flex items-center justify-center rounded hover:bg-gray-700/50 transition-colors opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100 focus:opacity-100"
        >
          <MoreVertical className="w-4 h-4 text-gray-400 group-hover:text-gray-300 hover:text-white" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="right"
        align="start"
        sideOffset={8}
        className="w-56 z-[100]"
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={(e) => {
            e.stopPropagation()
            onToggleStar?.(thread.id)
          }}
        >
          <Star className={cn(
            "w-4 h-4 mr-2",
            thread.isStarred ? "fill-yellow-400 text-yellow-400" : ""
          )} />
          {thread.isStarred ? 'Unstar' : 'Star'} thread
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={async (e) => {
            e.stopPropagation()
            if (thread.isPinned && onUnpinThread) {
              await onUnpinThread(thread.id)
            } else if (!thread.isPinned && onPinThread) {
              await onPinThread(thread.id)
            }
          }}
        >
          <Pin className={cn(
            "w-4 h-4 mr-2",
            thread.isPinned ? "text-blue-400" : ""
          )} />
          {thread.isPinned ? 'Unpin' : 'Pin'} thread
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={(e) => {
            e.stopPropagation()
            // Add compress functionality
            toast.info('Compress context feature available in thread view')
          }}
        >
          <Minimize2 className="w-4 h-4 mr-2" />
          Compress context
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-gray-700/50 my-1" />
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={(e) => {
            e.stopPropagation()
            onManageThread(thread)
          }}
        >
          <Edit className="w-4 h-4 mr-2" />
          Edit thread
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={(e) => {
            e.stopPropagation()
            // Move to section logic
            toast.info('Drag and drop to move threads coming soon!')
          }}
        >
          <Folder className="w-4 h-4 mr-2" />
          Move to section
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={async (e) => {
            e.stopPropagation()
            if (onShareThread) {
              await onShareThread(thread.id)
            }
          }}
        >
          <Share2 className="w-4 h-4 mr-2" />
          Share thread
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={(e) => {
            e.stopPropagation()
            onManageThread(thread)
          }}
        >
          <Users className="w-4 h-4 mr-2" />
          Manage members
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={(e) => {
            e.stopPropagation()
            onMarkAsUnread?.(thread.id)
          }}
        >
          <EyeOff className="w-4 h-4 mr-2" />
          Mark as unread
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={(e) => {
            e.stopPropagation()
            // Copy thread link
            navigator.clipboard.writeText(`${window.location.origin}/aioptimise/thread/${thread.id}`)
            toast.success('Thread link copied!')
          }}
        >
          <Copy className="w-4 h-4 mr-2" />
          Copy link
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-gray-700/50 my-1" />
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={(e) => {
            e.stopPropagation()
            onArchiveThread(thread.id)
          }}
        >
          <Archive className="w-4 h-4 mr-2" />
          {thread.isArchived ? 'Unarchive' : 'Archive'} thread
        </DropdownMenuItem>
        <DropdownMenuItem
          className="text-red-400 hover:bg-red-500/20 focus:bg-red-500/20 cursor-pointer"
          onClick={(e) => {
            e.stopPropagation()
            onDeleteThread(thread.id)
          }}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Delete thread
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
), (prev, next) => {
  // Custom comparison to prevent re-renders when thread object reference changes
  // but content remains the same (common with React Query / SWR)
  return (
    prev.thread.id === next.thread.id &&
    prev.thread.title === next.thread.title &&
    prev.thread.isPinned === next.thread.isPinned &&
    prev.thread.isStarred === next.thread.isStarred &&
    prev.thread.isArchived === next.thread.isArchived &&
    prev.thread.lastMessageAt === next.thread.lastMessageAt &&
    prev.thread.messageCount === next.thread.messageCount &&
    prev.currentThread?.id === next.currentThread?.id
    // We assume handler functions are stable (handled by parent with useCallback)
  )
})
ThreadItem.displayName = 'ThreadItem'

export function EnhancedSidebar({
  threads,
  drafts,
  sections = [],
  currentThread,
  isOpen,
  isLoading = false,
  onThreadSelect,
  onCreateThread,
  onCreateThreadType,
  onToggleStar,
  organizationMembers,
  className,
  onMarkAsUnread,
  onUpdateThread,
  onInviteMember,
  onRemoveMember,
  onArchiveThread,
  onDeleteThread,
  onPinThread,
  onUnpinThread,
  onShareThread,
  onUnshareThread,
  onThreadHover,
  onlineUsersCount = 0,
  isWebSocketConnected = false,
  onGlobalSearch,
  onSetStatus,
  onOpenSavedItems,
  onClose,
  isMobile = false
}: EnhancedSidebarProps) {
  const { data: session } = useSession()
  const [searchQuery, setSearchQuery] = useState('')
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({
    threads: false,
    drafts: false,
    starred: false,
    external: false,
    channels: false,
    direct: false,
    huddles: false,
    // Dynamic sections will be added here
  })

  // Dialog state management
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showManageDialog, setShowManageDialog] = useState(false)
  const [selectedThreadForManagement, setSelectedThreadForManagement] = useState<Thread | null>(null)
  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [actionThread, setActionThread] = useState<Thread | null>(null)

  // Optimized filtering with useMemo to prevent unnecessary re-computations
  const categorizedThreads = useMemo(() => {
    // Filter out empty threads, duplicates, and organize properly
    // Allow "New Chat", "New Channel", etc. which are valid default titles
    const validThreads = threads.filter(t =>
      !t.isArchived &&
      t.title &&
      t.title.trim() !== '' &&
      !t.title.includes('New Project Set') && // Remove empty/placeholder threads
      !t.title.includes('Untitled') && // Remove untitled threads
      !t.title.startsWith('Thread') && // Remove generic thread names
      t.title.length > 3 // Ensure meaningful titles
    )

    // Remove duplicates by title (keep the most recent one)
    const uniqueThreads = validThreads.reduce((acc, thread) => {
      const existing = acc.find(t => t.title === thread.title)
      if (!existing || (thread.lastMessageAt && (!existing.lastMessageAt || thread.lastMessageAt > existing.lastMessageAt))) {
        return [...acc.filter(t => t.title !== thread.title), thread]
      }
      return acc
    }, [] as Thread[])

    const threadsInSections = uniqueThreads.filter(t => t.sectionId)
    const threadsNotInSections = uniqueThreads.filter(t => !t.sectionId)

    // Active threads: STANDARD threads with at least 1 message
    const active = threadsNotInSections.filter(t => t.threadType === 'STANDARD' && (t.messageCount ?? 0) > 0)
    const starred = uniqueThreads.filter(t => t.isStarred)

    // Recent threads: Include ALL threads with lastMessageAt (including new ones with 0 messages)
    // This ensures newly created threads show up in the sidebar immediately
    const recent = uniqueThreads
      .filter(t => t.lastMessageAt)
      .sort((a, b) => new Date(b.lastMessageAt!).getTime() - new Date(a.lastMessageAt!).getTime())
      .slice(0, 10) // Show more recent threads to accommodate new ones

    const channels = threadsNotInSections.filter(t => t.threadType === 'CHANNEL')
    const direct = threadsNotInSections.filter(t => t.threadType === 'DIRECT')
    const huddles = threadsNotInSections.filter(t => t.threadType === 'HUDDLE')
    const external = threadsNotInSections.filter(t => t.hasExternalUsers)

    // Group threads by section
    const sectionThreads = sections.reduce((acc, section) => {
      acc[section.id] = threadsInSections.filter(t => t.sectionId === section.id)
      return acc
    }, {} as Record<string, Thread[]>)

    return { active, starred, recent, channels, direct, huddles, external, sectionThreads }
  }, [threads, sections])

  // Search filtering with debouncing effect
  const filteredThreads = useMemo(() => {
    const query = searchQuery.toLowerCase().trim()
    if (!query) return categorizedThreads

    const filterByQuery = (threadList: Thread[]) =>
      threadList.filter(t => t.title.toLowerCase().includes(query))

    const filteredSectionThreads = Object.keys(categorizedThreads.sectionThreads).reduce((acc, sectionId) => {
      acc[sectionId] = filterByQuery(categorizedThreads.sectionThreads[sectionId])
      return acc
    }, {} as Record<string, Thread[]>)

    return {
      active: filterByQuery(categorizedThreads.active),
      starred: filterByQuery(categorizedThreads.starred),
      recent: filterByQuery(categorizedThreads.recent),
      external: filterByQuery(categorizedThreads.external),
      channels: filterByQuery(categorizedThreads.channels),
      direct: filterByQuery(categorizedThreads.direct),
      huddles: filterByQuery(categorizedThreads.huddles),
      sectionThreads: filteredSectionThreads
    }
  }, [categorizedThreads, searchQuery])

  const toggleSection = useCallback((sectionId: string) => {
    setCollapsedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }))
  }, [])

  // Enhanced thread creation with dialog
  const handleCreateThreadWithDialog = useCallback(async (data: any) => {
    try {
      // Close dialog FIRST to allow overlay/pointer-events cleanup
      setShowCreateDialog(false)

      let newThreadId: string | undefined;

      if (onCreateThreadType) {
        // Wait a tiny bit for the dialog close animation/cleanup to start
        await new Promise(resolve => setTimeout(resolve, 50))

        const result = await onCreateThreadType(data)
        // If the result contains an ID (it should), use it
        if (result && result.id) {
          newThreadId = result.id
        }
        toast.success(`${data.threadType === 'CHANNEL' ? 'Channel' : 'Thread'} created successfully`)
      } else {
        // Fallback fetch logic
        const response = await fetch('/api/aioptimise/threads/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        })

        if (response.ok) {
          const newThread = await response.json()
          newThreadId = newThread.id
          toast.success(`${data.threadType === 'CHANNEL' ? 'Channel' : 'Thread'} created successfully`)
        } else {
          throw new Error('Failed to create thread')
        }
      }

      // Navigate AFTER dialog is known to be closing/closed
      if (newThreadId) {
        const targetThreadId = newThreadId
        setTimeout(() => {
          onThreadSelect(targetThreadId)
        }, 100)
      }

    } catch (error) {
      console.error('Thread creation error:', error)
      toast.error('Failed to create thread')
      // If error, reopen dialog so user can try again or see error? 
      // Or keep closed? Usually better to keep closed if we thought we were succeeding.
      // But if it failed, we might want to reopen. 
      // For now, let's assume if it failed after closing, they can just open it again.
    }
  }, [onCreateThreadType, onThreadSelect])

  // Thread management handlers
  const handleManageThread = useCallback((thread: Thread) => {
    setSelectedThreadForManagement(thread)
    setShowManageDialog(true)
  }, [])

  const handleUpdateThread = useCallback(async (threadId: string, updates: any) => {
    if (onUpdateThread) {
      await onUpdateThread(threadId, updates)
    }
  }, [onUpdateThread])

  const handleInviteMember = useCallback(async (threadId: string, memberId: string, role: string) => {
    if (onInviteMember) {
      await onInviteMember(threadId, memberId, role)
    }
  }, [onInviteMember])

  const handleRemoveMember = useCallback(async (threadId: string, memberId: string) => {
    if (onRemoveMember) {
      await onRemoveMember(threadId, memberId)
    }
  }, [onRemoveMember])

  const handleArchiveThread = useCallback(async (threadId: string) => {
    // Find the thread to get full details for confirmation dialog
    const thread = threads.find(t => t.id === threadId)
    if (thread) {
      setActionThread(thread)
      setShowArchiveConfirm(true)
    }
  }, [threads])

  const handleDeleteThread = useCallback(async (threadId: string) => {
    // Find the thread to get full details for confirmation dialog
    const thread = threads.find(t => t.id === threadId)
    if (thread) {
      setActionThread(thread)
      setShowDeleteConfirm(true)
    }
  }, [threads])

  const confirmArchiveThread = useCallback(async () => {
    if (actionThread && onArchiveThread) {
      await onArchiveThread(actionThread.id)
      setShowArchiveConfirm(false)
      setActionThread(null)
      toast.success('Thread archived successfully')
    }
  }, [actionThread, onArchiveThread])

  const confirmDeleteThread = useCallback(async () => {
    if (actionThread && onDeleteThread) {
      await onDeleteThread(actionThread.id)
      setShowDeleteConfirm(false)
      setActionThread(null)
      toast.success('Thread deleted permanently')
    }
  }, [actionThread, onDeleteThread])



  // Loading skeleton - using shared component
  const LoadingSkeletons = ({ count = 3 }: { count?: number }) => (
    <ThreadListSkeleton count={count} />
  )

  const SidebarSection = ({
    title,
    icon,
    count,
    isCollapsed,
    onToggle,
    children,
    className: sectionClassName
  }: {
    title: string
    icon: React.ReactNode
    count?: number
    isCollapsed: boolean
    onToggle: () => void
    children: React.ReactNode
    className?: string
  }) => (
    <div className={cn("mb-4 enhanced-sidebar-section", sectionClassName)}>
      <button
        onClick={onToggle}
        className="section-header flex items-center justify-between w-full p-2 rounded-lg transition-all duration-200 group"
      >
        <div className="flex items-center gap-2">
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-300" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-400 group-hover:text-gray-300" />
          )}
          {icon}
          <span className="section-title text-sm font-medium">{title}</span>
          {count !== undefined && count > 0 && (
            <span className="section-badge ml-auto inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium transition-colors">
              {count}
            </span>
          )}
        </div>
      </button>
      <div
        className={cn(
          "ml-6 transition-all duration-200 ease-in-out",
          isCollapsed
            ? "max-h-0 opacity-0 overflow-hidden"
            : "max-h-[500px] opacity-100 overflow-y-auto sidebar-accordion-scroll"
        )}
      >
        <div className="pr-2">
          {children}
        </div>
      </div>
    </div>
  )



  const DraftItem = ({ draft }: { draft: Draft }) => (
    <div className="group flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors hover:bg-gray-800/50">
      <FileText className="w-4 h-4 text-orange-400" />
      <div className="flex-1 min-w-0">
        <span className="text-sm text-white truncate">
          {draft.content.length > 30 ? `${draft.content.substring(0, 30)}...` : draft.content}
        </span>
        <div className="text-xs text-gray-400">
          {formatDistanceToNow(new Date(draft.updatedAt), { addSuffix: true })}
          {draft.reminderAt && (
            <span className="ml-2 text-amber-400">
              <Bell className="w-3 h-3 inline mr-1" />
              Reminder set
            </span>
          )}
        </div>
      </div>
    </div>
  )

  // Helper to calculate total unread count for a list of threads
  const getUnreadCount = (threadList: Thread[]) => {
    return threadList.reduce((acc, thread) => acc + (thread.unreadCount || 0), 0)
  }

  // Calculate unique threads for "All Threads" section to avoid double counting
  const allThreadsList = useMemo(() => {
    return [...filteredThreads.recent, ...filteredThreads.active]
      .filter((thread, index, self) =>
        index === self.findIndex(t => t.id === thread.id)
      )
  }, [filteredThreads.recent, filteredThreads.active])

  if (!isOpen) return null

  const sidebarContent = (
    <div
      className={cn(
        "w-72 bg-surface-1/95 backdrop-blur-xl border-r border-subtle flex flex-col h-full transition-transform duration-300 ease-in-out",
        isOpen ? "translate-x-0" : "-translate-x-full",
        isMobile && "fixed inset-y-0 left-0 z-50",
        className
      )}
    >
      {/* Header with User Profile */}
      <div className="p-4 border-b border-subtle">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            {/* Mobile close button */}
            {isMobile && onClose && (
              <button
                onClick={onClose}
                className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors mr-1"
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            )}
            <Avatar className="w-8 h-8">
              <AvatarImage src={session?.user?.image || undefined} />
              <AvatarFallback>
                {session?.user?.name?.[0] || session?.user?.email?.[0] || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h2 className="text-sm font-semibold text-white truncate">
                {session?.user?.name || 'AIOptimise V2'}
              </h2>
              <p className="text-xs text-gray-400 truncate">
                {session?.user?.email}
              </p>
              {currentThread && onlineUsersCount > 0 && (
                <div className="flex items-center gap-1 mt-1">
                  <div className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    isWebSocketConnected ? "bg-green-400" : "bg-gray-500"
                  )} />
                  <span className="text-xs text-gray-500">
                    {onlineUsersCount} online
                  </span>
                </div>
              )}
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700 flex-shrink-0"
              >
                <Plus className="w-4 h-4 mr-1" />
                <ChevronDown className="w-3 h-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 z-[100]">
              <DropdownMenuItem className="focus:bg-gray-800 focus:text-white cursor-pointer" onClick={onSetStatus}>
                <div className="flex items-center gap-2">
                  <span>Set Status</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-gray-800" />
              <DropdownMenuItem className="focus:bg-gray-800 focus:text-white cursor-pointer">
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowCreateDialog(true)}>
                <MessageSquare className="w-4 h-4 mr-2" />
                Create New Thread
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onCreateThreadType?.('DIRECT', 'Direct Message')}>
                <User className="w-4 h-4 mr-2" />
                Quick Direct Message
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onCreateThreadType?.('CHANNEL', 'New Channel')}>
                <Hash className="w-4 h-4 mr-2" />
                Quick Channel
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onCreateThreadType?.('HUDDLE', 'Team Huddle')}>
                <Headphones className="w-4 h-4 mr-2" />
                Quick Huddle
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onCreateThreadType?.('EXTERNAL', 'External Collaboration')}>
                <ExternalLink className="w-4 h-4 mr-2" />
                Quick External
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => {
                const name = prompt('Enter section name:')
                if (name) {
                  // Call API to create section
                  fetch('/api/aioptimise/sections', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name })
                  }).then(() => window.location.reload())
                }
              }}>
                <Folder className="w-4 h-4 mr-2" />
                Create Section
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Search */}
        <div className="relative flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              type="text"
              placeholder="Filter threads..."
              className="pl-9 bg-gray-800/50 border-gray-600 text-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20 text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button
            size="icon"
            variant="ghost"
            className="bg-gray-800/50 border border-gray-600 hover:bg-gray-700 text-gray-400 hover:text-white"
            onClick={onGlobalSearch}
            title="Global Search (Cmd+K)"
          >
            <Search className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Sidebar Content - Consolidated Enterprise Layout */}
      <div className="flex-1 overflow-y-auto p-4 space-y-1">

        {/* All Threads (Primary) - Combines Recent + Active */}
        <SidebarSection
          title="All Threads"
          icon={<MessageSquare className="w-4 h-4 text-indigo-400" />}
          count={getUnreadCount(allThreadsList)}
          isCollapsed={collapsedSections.threads}
          onToggle={() => toggleSection('threads')}
        >
          <div className="space-y-1">
            {isLoading ? (
              <LoadingSkeletons count={3} />
            ) : allThreadsList
              .slice(0, 12)
              .map((thread) => (
                <ThreadItem
                  key={thread.id}
                  thread={thread}
                  currentThread={currentThread}
                  onThreadSelect={onThreadSelect}
                  onThreadHover={onThreadHover}
                  onToggleStar={onToggleStar}
                  onPinThread={onPinThread}
                  onUnpinThread={onUnpinThread}
                  onShareThread={onShareThread}
                  onManageThread={handleManageThread}
                  onArchiveThread={handleArchiveThread}
                  onDeleteThread={handleDeleteThread}
                  onMarkAsUnread={onMarkAsUnread}
                />
              ))}
            {!isLoading && filteredThreads.active.length === 0 && filteredThreads.recent.length === 0 && (
              <div className="text-sm text-gray-500 p-3 text-center">
                No threads yet. Start a new conversation.
              </div>
            )}
          </div>
        </SidebarSection>

        {/* Starred - Quick Access */}
        {filteredThreads.starred.length > 0 && (
          <SidebarSection
            title="Starred"
            icon={<Star className="w-4 h-4 text-yellow-400" />}
            count={getUnreadCount(filteredThreads.starred)}
            isCollapsed={collapsedSections.starred}
            onToggle={() => toggleSection('starred')}
          >
            <div className="space-y-1">
              {filteredThreads.starred.map((thread) => (
                <ThreadItem
                  key={thread.id}
                  thread={thread}
                  currentThread={currentThread}
                  onThreadSelect={onThreadSelect}
                  onThreadHover={onThreadHover}
                  onToggleStar={onToggleStar}
                  onPinThread={onPinThread}
                  onUnpinThread={onUnpinThread}
                  onShareThread={onShareThread}
                  onManageThread={handleManageThread}
                  onArchiveThread={handleArchiveThread}
                  onDeleteThread={handleDeleteThread}
                  onMarkAsUnread={onMarkAsUnread}
                />
              ))}
            </div>
          </SidebarSection>
        )}

        {/* Saved & Drafts (Combined) */}
        {(drafts.length > 0 || onOpenSavedItems) && (
          <div className="space-y-1">
            <Button
              variant="ghost"
              className="w-full justify-start text-gray-400 hover:text-white hover:bg-gray-800/50 h-9"
              onClick={onOpenSavedItems}
            >
              <Bookmark className="w-4 h-4 mr-2 text-orange-400" />
              Saved & Drafts
              {drafts.length > 0 && (
                <span className="ml-auto text-xs bg-gray-700 px-1.5 py-0.5 rounded">
                  {drafts.length}
                </span>
              )}
            </Button>
          </div>
        )}

        {/* Workspaces Section Header */}
        {(filteredThreads.channels.length > 0 || filteredThreads.direct.length > 0 || filteredThreads.huddles.length > 0) && (
          <>
            <div className="pt-4 pb-2">
              <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider px-2">
                Workspaces
              </span>
            </div>

            {/* Channels */}
            {filteredThreads.channels.length > 0 && (
              <SidebarSection
                title="Channels"
                icon={<Hash className="w-4 h-4 text-blue-400" />}
                count={getUnreadCount(filteredThreads.channels)}
                isCollapsed={collapsedSections.channels}
                onToggle={() => toggleSection('channels')}
              >
                <div className="space-y-1">
                  {filteredThreads.channels.map((thread) => (
                    <ThreadItem
                      key={thread.id}
                      thread={thread}
                      currentThread={currentThread}
                      onThreadSelect={onThreadSelect}
                      onThreadHover={onThreadHover}
                      onToggleStar={onToggleStar}
                      onPinThread={onPinThread}
                      onUnpinThread={onUnpinThread}
                      onShareThread={onShareThread}
                      onManageThread={handleManageThread}
                      onArchiveThread={handleArchiveThread}
                      onDeleteThread={handleDeleteThread}
                      onMarkAsUnread={onMarkAsUnread}
                    />
                  ))}
                </div>
              </SidebarSection>
            )}

            {/* Direct Messages */}
            {filteredThreads.direct.length > 0 && (
              <SidebarSection
                title="Direct Messages"
                icon={<User className="w-4 h-4 text-purple-400" />}
                count={getUnreadCount(filteredThreads.direct)}
                isCollapsed={collapsedSections.direct}
                onToggle={() => toggleSection('direct')}
              >
                <div className="space-y-1">
                  {filteredThreads.direct.map((thread) => (
                    <ThreadItem
                      key={thread.id}
                      thread={thread}
                      currentThread={currentThread}
                      onThreadSelect={onThreadSelect}
                      onThreadHover={onThreadHover}
                      onToggleStar={onToggleStar}
                      onPinThread={onPinThread}
                      onUnpinThread={onUnpinThread}
                      onShareThread={onShareThread}
                      onManageThread={handleManageThread}
                      onArchiveThread={handleArchiveThread}
                      onDeleteThread={handleDeleteThread}
                      onMarkAsUnread={onMarkAsUnread}
                    />
                  ))}
                </div>
              </SidebarSection>
            )}

            {/* Huddles */}
            {filteredThreads.huddles.length > 0 && (
              <SidebarSection
                title="Huddles"
                icon={<Headphones className="w-4 h-4 text-green-400" />}
                count={getUnreadCount(filteredThreads.huddles)}
                isCollapsed={collapsedSections.huddles}
                onToggle={() => toggleSection('huddles')}
              >
                <div className="space-y-1">
                  {filteredThreads.huddles.map((thread) => (
                    <ThreadItem
                      key={thread.id}
                      thread={thread}
                      currentThread={currentThread}
                      onThreadSelect={onThreadSelect}
                      onThreadHover={onThreadHover}
                      onToggleStar={onToggleStar}
                      onPinThread={onPinThread}
                      onUnpinThread={onUnpinThread}
                      onShareThread={onShareThread}
                      onManageThread={handleManageThread}
                      onArchiveThread={handleArchiveThread}
                      onDeleteThread={handleDeleteThread}
                      onMarkAsUnread={onMarkAsUnread}
                    />
                  ))}
                </div>
              </SidebarSection>
            )}
          </>
        )}

        {/* External Connections - Only show if exists */}
        {filteredThreads.external.length > 0 && (
          <>
            <div className="pt-4 pb-2">
              <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider px-2">
                External
              </span>
            </div>
            <SidebarSection
              title="External Connections"
              icon={<ExternalLink className="w-4 h-4 text-amber-400" />}
              count={getUnreadCount(filteredThreads.external)}
              isCollapsed={collapsedSections.external}
              onToggle={() => toggleSection('external')}
            >
              <div className="space-y-1">
                {filteredThreads.external.map((thread) => (
                  <ThreadItem
                    key={thread.id}
                    thread={thread}
                    currentThread={currentThread}
                    onThreadSelect={onThreadSelect}
                    onThreadHover={onThreadHover}
                    onToggleStar={onToggleStar}
                    onPinThread={onPinThread}
                    onUnpinThread={onUnpinThread}
                    onShareThread={onShareThread}
                    onManageThread={handleManageThread}
                    onArchiveThread={handleArchiveThread}
                    onDeleteThread={handleDeleteThread}
                    onMarkAsUnread={onMarkAsUnread}
                  />
                ))}
              </div>
            </SidebarSection>
          </>
        )}

        {/* Custom Sections */}
        {sections.length > 0 && (
          <>
            <div className="pt-4 pb-2">
              <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider px-2">
                Custom Sections
              </span>
            </div>
            {sections.map(section => {
              const sectionThreads = filteredThreads.sectionThreads[section.id] || []
              if (sectionThreads.length === 0 && !searchQuery) return null

              return (
                <SidebarSection
                  key={section.id}
                  title={section.name}
                  icon={<Folder className="w-4 h-4 text-indigo-400" />}
                  count={getUnreadCount(sectionThreads)}
                  isCollapsed={collapsedSections[section.id] || false}
                  onToggle={() => toggleSection(section.id)}
                >
                  <div className="space-y-1">
                    {sectionThreads.map((thread) => (
                      <ThreadItem
                        key={thread.id}
                        thread={thread}
                        currentThread={currentThread}
                        onThreadSelect={onThreadSelect}
                        onThreadHover={onThreadHover}
                        onToggleStar={onToggleStar}
                        onPinThread={onPinThread}
                        onUnpinThread={onUnpinThread}
                        onShareThread={onShareThread}
                        onManageThread={handleManageThread}
                        onArchiveThread={handleArchiveThread}
                        onDeleteThread={handleDeleteThread}
                        onMarkAsUnread={onMarkAsUnread}
                      />
                    ))}
                  </div>
                </SidebarSection>
              )
            })}
          </>
        )}
      </div>


      {/* Thread Creation Dialog */}
      <ThreadCreationDialog
        isOpen={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        onCreateThread={handleCreateThreadWithDialog}
        organizationMembers={organizationMembers}
      />

      {/* Thread Management Dialog */}
      {selectedThreadForManagement && (
        <ThreadManagementDialog
          isOpen={showManageDialog}
          onClose={() => {
            setShowManageDialog(false)
            setSelectedThreadForManagement(null)
          }}
          thread={{
            ...selectedThreadForManagement,
            description: selectedThreadForManagement.description ?? undefined,
            collaborators: selectedThreadForManagement.collaborators ?? undefined,
            isArchived: selectedThreadForManagement.isArchived ?? false,
            isPinned: selectedThreadForManagement.isPinned ?? false,
            isStarred: selectedThreadForManagement.isStarred ?? false,
            isShared: selectedThreadForManagement.isShared || false,
            shareId: selectedThreadForManagement.shareId ?? null,
            threadType: selectedThreadForManagement.threadType ?? 'STANDARD',
            hasExternalUsers: selectedThreadForManagement.hasExternalUsers ?? false,
            isForwardingAllowed: selectedThreadForManagement.isForwardingAllowed ?? true
          }}
          organizationMembers={organizationMembers}
          currentUser={{
            id: session?.user?.id || '',
            name: session?.user?.name || '',
            email: session?.user?.email || ''
          }}
          onUpdateThread={handleUpdateThread}
          onInviteMember={handleInviteMember}
          onRemoveMember={handleRemoveMember}
          onArchiveThread={handleArchiveThread}
          onDeleteThread={handleDeleteThread}
        />
      )}

      {/* Archive Confirmation Dialog */}
      {actionThread && (
        <ThreadActionConfirmation
          isOpen={showArchiveConfirm}
          onClose={() => {
            setShowArchiveConfirm(false)
            setActionThread(null)
          }}
          onConfirm={confirmArchiveThread}
          action="archive"
          thread={{
            id: actionThread.id,
            title: actionThread.title,
            messageCount: actionThread.messageCount,
            collaborators: actionThread.collaborators || undefined,
            isShared: actionThread.isShared,
            shareId: actionThread.shareId || undefined,
            lastMessageAt: actionThread.lastMessageAt || undefined
          }}
          currentUser={session?.user ? {
            id: session.user.id || '',
            name: session.user.name || undefined,
            email: session.user.email || ''
          } : undefined}
          onlineUsers={[]}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {actionThread && (
        <ThreadActionConfirmation
          isOpen={showDeleteConfirm}
          onClose={() => {
            setShowDeleteConfirm(false)
            setActionThread(null)
          }}
          onConfirm={confirmDeleteThread}
          action="delete"
          thread={{
            id: actionThread.id,
            title: actionThread.title,
            messageCount: actionThread.messageCount,
            collaborators: actionThread.collaborators || undefined,
            isShared: actionThread.isShared,
            shareId: actionThread.shareId || undefined,
            lastMessageAt: actionThread.lastMessageAt || undefined
          }}
          currentUser={session?.user ? {
            id: session.user.id || '',
            name: session.user.name || undefined,
            email: session.user.email || ''
          } : undefined}
          onlineUsers={[]}
        />
      )}
    </div>
  )

  // On mobile, wrap with backdrop overlay
  if (isMobile) {
    return (
      <>
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"
          onClick={onClose}
          aria-hidden="true"
        />
        {sidebarContent}
      </>
    )
  }

  return sidebarContent
}

// Custom comparison function for memo
// Ignores isWebSocketConnected and onlineUsersCount changes to prevent
// sidebar flickering when Pusher connection state changes
const areEnhancedSidebarPropsEqual = (
  prevProps: EnhancedSidebarProps,
  nextProps: EnhancedSidebarProps
): boolean => {
  // These props change frequently due to Pusher but don't affect sidebar content
  // Ignore them to prevent re-renders that reset hover/dropdown states
  const ignoredProps = ['isWebSocketConnected', 'onlineUsersCount']

  // Check all props except the ignored ones
  const prevKeys = Object.keys(prevProps) as (keyof EnhancedSidebarProps)[]

  for (const key of prevKeys) {
    if (ignoredProps.includes(key)) continue

    // For functions, assume they're stable (memoized with useCallback by parent)
    if (typeof prevProps[key] === 'function') continue

    // For threads array, do a deep comparison on ID and key properties
    if (key === 'threads') {
      const prevThreads = prevProps.threads
      const nextThreads = nextProps.threads
      if (prevThreads.length !== nextThreads.length) return false
      for (let i = 0; i < prevThreads.length; i++) {
        if (prevThreads[i].id !== nextThreads[i].id ||
          prevThreads[i].title !== nextThreads[i].title ||
          prevThreads[i].isPinned !== nextThreads[i].isPinned ||
          prevThreads[i].isStarred !== nextThreads[i].isStarred ||
          prevThreads[i].isArchived !== nextThreads[i].isArchived ||
          prevThreads[i].lastMessageAt !== nextThreads[i].lastMessageAt) {
          return false
        }
      }
      continue
    }

    // For drafts array, compare length and IDs
    if (key === 'drafts') {
      const prevDrafts = prevProps.drafts
      const nextDrafts = nextProps.drafts
      if (prevDrafts.length !== nextDrafts.length) return false
      for (let i = 0; i < prevDrafts.length; i++) {
        if (prevDrafts[i].id !== nextDrafts[i].id) return false
      }
      continue
    }

    // For currentThread, compare ID only
    if (key === 'currentThread') {
      if (prevProps.currentThread?.id !== nextProps.currentThread?.id) return false
      continue
    }

    // Default shallow comparison for other props
    if (prevProps[key] !== nextProps[key]) return false
  }

  return true
}

export const MemoizedEnhancedSidebar = memo(EnhancedSidebar, areEnhancedSidebarPropsEqual);