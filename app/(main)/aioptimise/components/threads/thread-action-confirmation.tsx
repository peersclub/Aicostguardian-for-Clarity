'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Archive, Trash2, AlertTriangle, Users, Link2, Clock,
  MessageSquare, UserX, Mail, Globe, Shield, Activity,
  Info, XCircle, CheckCircle, Loader2, AlertCircle,
  Eye, Edit3, Crown, Undo, FileText, Hash, Database
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'
import { toast } from 'sonner'

interface ThreadActionConfirmationProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => Promise<void>
  action: 'archive' | 'delete'
  thread: {
    id: string
    title: string
    messageCount?: number
    collaborators?: any[]
    pendingInvitations?: any[]
    isShared?: boolean
    shareId?: string | null
    lastMessageAt?: Date | string
    createdAt?: Date | string
    hasActiveUsers?: boolean
    activeUserCount?: number
    typingUsers?: string[]
    owner?: {
      id: string
      name?: string
      email: string
      image?: string | null
    }
  }
  currentUser?: {
    id: string
    name?: string
    email: string
  }
  onlineUsers?: string[]
}

interface ImpactItem {
  icon: React.ReactNode
  label: string
  value: string | number
  severity: 'low' | 'medium' | 'high'
  description?: string
}

export function ThreadActionConfirmation({
  isOpen,
  onClose,
  onConfirm,
  action,
  thread,
  currentUser,
  onlineUsers = []
}: ThreadActionConfirmationProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [understood, setUnderstood] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const [showUndoHint, setShowUndoHint] = useState(false)
  const [impactAnalysis, setImpactAnalysis] = useState<ImpactItem[]>([])

  // Calculate impact analysis
  useEffect(() => {
    if (!isOpen) return

    const impacts: ImpactItem[] = []

    // Message count impact
    if (thread.messageCount) {
      impacts.push({
        icon: <MessageSquare className="w-4 h-4" />,
        label: 'Messages',
        value: thread.messageCount,
        severity: thread.messageCount > 100 ? 'high' : thread.messageCount > 20 ? 'medium' : 'low',
        description: action === 'delete' ? 'Will be permanently deleted' : 'Will be hidden'
      })
    }

    // Active collaborators impact
    const activeCollaborators = thread.collaborators?.filter(c => c.acceptedAt) || []
    if (activeCollaborators.length > 0) {
      const onlineCollaborators = activeCollaborators.filter(c =>
        onlineUsers.includes(c.userId || c.id)
      )
      impacts.push({
        icon: <Users className="w-4 h-4" />,
        label: 'Active Collaborators',
        value: `${activeCollaborators.length} (${onlineCollaborators.length} online)`,
        severity: onlineCollaborators.length > 0 ? 'high' : 'medium',
        description: action === 'delete'
          ? 'Will lose access immediately'
          : 'Will see archived status'
      })
    }

    // Pending invitations
    if (thread.pendingInvitations && thread.pendingInvitations.length > 0) {
      impacts.push({
        icon: <Mail className="w-4 h-4" />,
        label: 'Pending Invitations',
        value: thread.pendingInvitations.length,
        severity: 'medium',
        description: 'Will be automatically cancelled'
      })
    }

    // Shared link impact
    if (thread.isShared && thread.shareId) {
      impacts.push({
        icon: <Globe className="w-4 h-4" />,
        label: 'Public Share Link',
        value: 'Active',
        severity: 'high',
        description: action === 'delete'
          ? 'Link will return 404 error'
          : 'Link will show archived message'
      })
    }

    // Currently typing users
    if (thread.typingUsers && thread.typingUsers.length > 0) {
      impacts.push({
        icon: <Activity className="w-4 h-4" />,
        label: 'Users Currently Typing',
        value: thread.typingUsers.length,
        severity: 'high',
        description: 'Their messages will be lost'
      })
    }

    // Last activity
    if (thread.lastMessageAt) {
      const lastActivity = formatDistanceToNow(new Date(thread.lastMessageAt))
      const isRecent = new Date(thread.lastMessageAt) > new Date(Date.now() - 24 * 60 * 60 * 1000)
      impacts.push({
        icon: <Clock className="w-4 h-4" />,
        label: 'Last Activity',
        value: lastActivity + ' ago',
        severity: isRecent ? 'high' : 'low',
        description: isRecent ? 'Recently active thread' : undefined
      })
    }

    // Thread age and history
    if (thread.createdAt) {
      const age = formatDistanceToNow(new Date(thread.createdAt))
      impacts.push({
        icon: <Database className="w-4 h-4" />,
        label: 'Thread Age',
        value: age,
        severity: 'low',
        description: 'Historical data since creation'
      })
    }

    setImpactAnalysis(impacts)
  }, [isOpen, thread, action, onlineUsers])

  const handleConfirm = async () => {
    // For delete action, require confirmation text
    if (action === 'delete' && confirmText !== thread.title) {
      toast.error('Please type the thread title to confirm deletion')
      return
    }

    // For archive with high impact, require checkbox
    const hasHighImpact = impactAnalysis.some(i => i.severity === 'high')
    if (action === 'archive' && hasHighImpact && !understood) {
      toast.error('Please acknowledge the impact before proceeding')
      return
    }

    setIsLoading(true)
    try {
      await onConfirm()

      if (action === 'archive') {
        setShowUndoHint(true)
        toast.success('Thread archived', {
          description: 'You can restore it from the archived threads section',
          action: {
            label: 'Undo',
            onClick: () => {
              // Trigger unarchive
              toast.info('Restoring thread...')
            }
          }
        })
      } else {
        toast.success('Thread deleted permanently')
      }

      setTimeout(() => {
        onClose()
      }, action === 'archive' ? 2000 : 500)
    } catch (error) {
      toast.error(`Failed to ${action} thread`)
      console.error(`Failed to ${action} thread:`, error)
    } finally {
      setIsLoading(false)
    }
  }

  const getSeverityColor = (severity: 'low' | 'medium' | 'high') => {
    switch (severity) {
      case 'high':
        return 'text-red-400 border-red-500/30 bg-red-500/10'
      case 'medium':
        return 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10'
      case 'low':
        return 'text-green-400 border-green-500/30 bg-green-500/10'
    }
  }

  const getActionIcon = () => {
    return action === 'delete' ? (
      <Trash2 className="w-6 h-6 text-red-400" />
    ) : (
      <Archive className="w-6 h-6 text-amber-400" />
    )
  }

  const getActionColor = () => {
    return action === 'delete' ? 'text-red-400' : 'text-amber-400'
  }

  const getActionBgColor = () => {
    return action === 'delete' ? 'bg-red-500/10' : 'bg-amber-500/10'
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent className="bg-gray-900/95 backdrop-blur-xl border-gray-700 text-white max-w-2xl">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-3">
            <div className={cn('p-2 rounded-lg', getActionBgColor())}>
              {getActionIcon()}
            </div>
            <span className="text-xl">
              {action === 'delete' ? 'Delete Thread Permanently?' : 'Archive Thread?'}
            </span>
          </AlertDialogTitle>

          <AlertDialogDescription asChild>
            <div className="space-y-4">
              {/* Thread Info */}
              <div className="p-3 bg-gray-800/50 rounded-lg border border-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-white font-medium">{thread.title}</h3>
                    <p className="text-sm text-gray-400 mt-1">
                      Thread ID: {thread.id.slice(0, 8)}...
                    </p>
                  </div>
                  {thread.owner && (
                    <div className="flex items-center gap-2">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={thread.owner.image || undefined} />
                        <AvatarFallback>
                          {thread.owner.name?.[0] || thread.owner.email[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="text-sm">
                        <p className="text-gray-300">Owner</p>
                        <p className="text-xs text-gray-500">{thread.owner.name || thread.owner.email}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Impact Analysis */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-gray-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  Impact Analysis
                </h4>
                <ScrollArea className="h-[200px] rounded-lg border border-gray-700 p-3">
                  <div className="space-y-2">
                    {impactAnalysis.map((impact, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className={cn(
                          'flex items-start gap-3 p-2 rounded-lg border',
                          getSeverityColor(impact.severity)
                        )}
                      >
                        <div className="mt-0.5">{impact.icon}</div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">{impact.label}</span>
                            <span className="text-sm font-bold">{impact.value}</span>
                          </div>
                          {impact.description && (
                            <p className="text-xs opacity-80 mt-0.5">{impact.description}</p>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </ScrollArea>
              </div>

              {/* Warning Messages */}
              <div className={cn(
                'p-3 rounded-lg border',
                action === 'delete'
                  ? 'bg-red-500/10 border-red-500/30'
                  : 'bg-amber-500/10 border-amber-500/30'
              )}>
                <div className="flex gap-2">
                  <AlertTriangle className={cn('w-5 h-5 mt-0.5', getActionColor())} />
                  <div className="space-y-2 flex-1">
                    {action === 'delete' ? (
                      <>
                        <p className="text-sm text-red-400 font-medium">
                          This action cannot be undone!
                        </p>
                        <ul className="text-xs text-red-300 space-y-1 ml-4">
                          <li>• All messages will be permanently deleted</li>
                          <li>• Collaborators will lose access immediately</li>
                          <li>• Shared links will return 404 errors</li>
                          <li>• This action is logged for audit purposes</li>
                        </ul>
                      </>
                    ) : (
                      <>
                        <p className="text-sm text-amber-400 font-medium">
                          Thread will be hidden from active lists
                        </p>
                        <ul className="text-xs text-amber-300 space-y-1 ml-4">
                          <li>• You can restore it from archived threads</li>
                          <li>• Collaborators will see "Archived" status</li>
                          <li>• Shared links will show archived message</li>
                          <li>• Messages and data are preserved</li>
                        </ul>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Confirmation Requirements */}
              {action === 'delete' ? (
                <div className="space-y-2">
                  <label className="text-sm text-gray-300">
                    Type <span className="font-mono bg-gray-800 px-2 py-1 rounded text-red-400">{thread.title}</span> to confirm
                  </label>
                  <input
                    type="text"
                    value={confirmText}
                    onChange={(e) => setConfirmText(e.target.value)}
                    placeholder="Enter thread title"
                    className="w-full px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:border-red-500"
                  />
                </div>
              ) : (
                impactAnalysis.some(i => i.severity === 'high') && (
                  <div className="flex items-start gap-2">
                    <Checkbox
                      id="understand"
                      checked={understood}
                      onCheckedChange={(checked) => setUnderstood(checked as boolean)}
                      className="mt-0.5"
                    />
                    <label htmlFor="understand" className="text-sm text-gray-300 cursor-pointer">
                      I understand the impact of archiving this thread and want to proceed
                    </label>
                  </div>
                )
              )}

              {/* Collaborator Notification Preview */}
              {thread.collaborators && (thread.collaborators?.length ?? 0) > 0 && (
                <div className="p-3 bg-gray-800/30 rounded-lg border border-gray-700">
                  <p className="text-xs text-gray-400 mb-2">
                    <Info className="w-3 h-3 inline mr-1" />
                    The following collaborators will be notified:
                  </p>
                  <div className="flex -space-x-2">
                    {thread.collaborators.slice(0, 5).map((collab, index) => (
                      <Avatar key={index} className="w-6 h-6 border-2 border-gray-800">
                        <AvatarImage src={collab.user?.image || collab.image} />
                        <AvatarFallback className="text-xs">
                          {collab.user?.name?.[0] || collab.name?.[0] || '?'}
                        </AvatarFallback>
                      </Avatar>
                    ))}
                    {(thread.collaborators?.length ?? 0) > 5 && (
                      <div className="w-6 h-6 rounded-full bg-gray-700 border-2 border-gray-800 flex items-center justify-center">
                        <span className="text-xs text-gray-300">+{(thread.collaborators?.length ?? 0) - 5}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Undo Hint for Archive */}
              <AnimatePresence>
                {showUndoHint && action === 'archive' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="flex items-center gap-2 p-2 bg-green-500/10 border border-green-500/30 rounded-lg"
                  >
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span className="text-sm text-green-400">
                      Thread archived! You can restore it anytime from the archived section.
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
            className="bg-gray-800/50 border-gray-600 text-gray-300 hover:bg-gray-700/50"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={
              isLoading ||
              (action === 'delete' && confirmText !== thread.title) ||
              (action === 'archive' && impactAnalysis.some(i => i.severity === 'high') && !understood)
            }
            className={cn(
              action === 'delete'
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-amber-600 hover:bg-amber-700'
            )}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {action === 'delete' ? 'Deleting...' : 'Archiving...'}
              </>
            ) : (
              <>
                {getActionIcon()}
                <span className="ml-2">
                  {action === 'delete' ? 'Delete Permanently' : 'Archive Thread'}
                </span>
              </>
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}