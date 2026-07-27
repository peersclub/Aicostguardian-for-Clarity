'use client'

import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Archive, Trash2, AlertTriangle, Info, Eye, Lock,
  UserX, ChevronLeft, Mail, Clock, X, Undo, Home,
  MessageSquareOff, Shield, AlertCircle
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

interface ThreadStatusBannerProps {
  status: 'archived' | 'deleted' | 'no-access' | 'removed' | 'read-only'
  thread?: {
    id?: string
    title?: string
    archivedAt?: Date | string
    archivedBy?: {
      id: string
      name?: string
      email: string
      image?: string | null
    }
    deletedAt?: Date | string
    deletedBy?: {
      id: string
      name?: string
      email: string
    }
    owner?: {
      id: string
      name?: string
      email: string
    }
  }
  currentUser?: {
    id: string
    role?: string
  }
  onRequestAccess?: () => void
  onGoHome?: () => void
  onContactOwner?: () => void
  onRestoreThread?: () => Promise<void>
}

export function ThreadStatusBanner({
  status,
  thread,
  currentUser,
  onRequestAccess,
  onGoHome,
  onContactOwner,
  onRestoreThread
}: ThreadStatusBannerProps) {
  const router = useRouter()
  const [isRestoring, setIsRestoring] = useState(false)
  const [showDetails, setShowDetails] = useState(false)

  // Auto-expand details for deleted threads
  useEffect(() => {
    if (status === 'deleted') {
      setShowDetails(true)
    }
  }, [status])

  const handleRestore = async () => {
    if (!onRestoreThread) return

    setIsRestoring(true)
    try {
      await onRestoreThread()
      toast.success('Thread restored successfully!')
    } catch (error) {
      toast.error('Failed to restore thread')
    } finally {
      setIsRestoring(false)
    }
  }

  const handleGoHome = () => {
    if (onGoHome) {
      onGoHome()
    } else {
      router.push('/aioptimise')
    }
  }

  const getStatusConfig = () => {
    switch (status) {
      case 'archived':
        return {
          icon: <Archive className="w-5 h-5" />,
          title: 'Thread Archived',
          description: 'This thread has been archived and is read-only',
          bgColor: 'bg-amber-500/10',
          borderColor: 'border-amber-500/30',
          textColor: 'text-amber-400',
          showRestore: thread?.archivedBy?.id === currentUser?.id || currentUser?.role === 'ADMIN'
        }

      case 'deleted':
        return {
          icon: <Trash2 className="w-5 h-5" />,
          title: 'Thread Deleted',
          description: 'This thread has been permanently deleted',
          bgColor: 'bg-red-500/10',
          borderColor: 'border-red-500/30',
          textColor: 'text-red-400',
          showRestore: false
        }

      case 'no-access':
        return {
          icon: <Lock className="w-5 h-5" />,
          title: 'Access Denied',
          description: 'You do not have permission to view this thread',
          bgColor: 'bg-gray-500/10',
          borderColor: 'border-gray-500/30',
          textColor: 'text-gray-400',
          showRestore: false
        }

      case 'removed':
        return {
          icon: <UserX className="w-5 h-5" />,
          title: 'Access Removed',
          description: 'Your access to this thread has been revoked',
          bgColor: 'bg-orange-500/10',
          borderColor: 'border-orange-500/30',
          textColor: 'text-orange-400',
          showRestore: false
        }

      case 'read-only':
        return {
          icon: <Eye className="w-5 h-5" />,
          title: 'Read-Only Access',
          description: 'You have view-only permissions for this thread',
          bgColor: 'bg-blue-500/10',
          borderColor: 'border-blue-500/30',
          textColor: 'text-blue-400',
          showRestore: false
        }

      default:
        return {
          icon: <Info className="w-5 h-5" />,
          title: 'Thread Status',
          description: 'Thread status information',
          bgColor: 'bg-gray-500/10',
          borderColor: 'border-gray-500/30',
          textColor: 'text-gray-400',
          showRestore: false
        }
    }
  }

  const config = getStatusConfig()

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="relative"
      >
        {/* Main Banner */}
        <Alert className={cn(
          'mb-4 backdrop-blur-xl',
          config.bgColor,
          config.borderColor
        )}>
          <div className={config.textColor}>{config.icon}</div>
          <AlertTitle className={cn('text-lg', config.textColor)}>
            {config.title}
          </AlertTitle>
          <AlertDescription className="mt-2">
            <div className="space-y-3">
              {/* Main Description */}
              <p className="text-gray-300">{config.description}</p>

              {/* Thread Info */}
              {thread?.title && (
                <div className="flex items-center gap-2">
                  <MessageSquareOff className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-400">
                    Thread: <span className="font-medium text-gray-300">{thread.title}</span>
                  </span>
                </div>
              )}

              {/* Additional Details Toggle */}
              {(status === 'archived' || status === 'deleted') && (
                <button
                  onClick={() => setShowDetails(!showDetails)}
                  className="text-xs text-gray-400 hover:text-gray-300 transition-colors"
                >
                  {showDetails ? 'Hide' : 'Show'} details
                </button>
              )}

              {/* Expanded Details */}
              <AnimatePresence>
                {showDetails && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-3 space-y-2 border-t border-gray-700/50">
                      {/* Archived/Deleted By */}
                      {status === 'archived' && thread?.archivedBy && (
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-400">
                            Archived by <span className="font-medium">{thread.archivedBy.name || thread.archivedBy.email}</span>
                            {thread.archivedAt && (
                              <span> {formatDistanceToNow(new Date(thread.archivedAt))} ago</span>
                            )}
                          </span>
                        </div>
                      )}

                      {status === 'deleted' && thread?.deletedBy && (
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-400">
                            Deleted by <span className="font-medium">{thread.deletedBy.name || thread.deletedBy.email}</span>
                            {thread.deletedAt && (
                              <span> {formatDistanceToNow(new Date(thread.deletedAt))} ago</span>
                            )}
                          </span>
                        </div>
                      )}

                      {/* Owner Info */}
                      {thread?.owner && (
                        <div className="flex items-center gap-2 text-sm">
                          <Shield className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-400">
                            Thread owner: <span className="font-medium">{thread.owner.name || thread.owner.email}</span>
                          </span>
                        </div>
                      )}

                      {/* Reason for Status */}
                      {status === 'archived' && (
                        <div className="p-2 bg-amber-500/5 rounded-lg border border-amber-500/20">
                          <p className="text-xs text-amber-300">
                            Archived threads are preserved but hidden from active lists.
                            Messages and collaborators are maintained. The thread can be restored by the owner or admin.
                          </p>
                        </div>
                      )}

                      {status === 'deleted' && (
                        <div className="p-2 bg-red-500/5 rounded-lg border border-red-500/20">
                          <p className="text-xs text-red-300">
                            <AlertTriangle className="w-3 h-3 inline mr-1" />
                            This thread and all its messages have been permanently deleted.
                            This action cannot be undone. The deletion has been logged for audit purposes.
                          </p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2">
                {/* Restore Button (for archived threads) */}
                {status === 'archived' && config.showRestore && (
                  <Button
                    size="sm"
                    onClick={handleRestore}
                    disabled={isRestoring}
                    className="bg-amber-600 hover:bg-amber-700"
                  >
                    {isRestoring ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        >
                          <Undo className="w-4 h-4 mr-2" />
                        </motion.div>
                        Restoring...
                      </>
                    ) : (
                      <>
                        <Undo className="w-4 h-4 mr-2" />
                        Restore Thread
                      </>
                    )}
                  </Button>
                )}

                {/* Request Access (for no-access/removed) */}
                {(status === 'no-access' || status === 'removed') && onRequestAccess && (
                  <Button
                    size="sm"
                    onClick={onRequestAccess}
                    variant="outline"
                    className="border-gray-600 text-gray-300 hover:bg-gray-800/50"
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Request Access
                  </Button>
                )}

                {/* Contact Owner */}
                {thread?.owner && onContactOwner && (
                  <Button
                    size="sm"
                    onClick={onContactOwner}
                    variant="outline"
                    className="border-gray-600 text-gray-300 hover:bg-gray-800/50"
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Contact Owner
                  </Button>
                )}

                {/* Go to Home */}
                <Button
                  size="sm"
                  onClick={handleGoHome}
                  variant="outline"
                  className="border-gray-600 text-gray-300 hover:bg-gray-800/50"
                >
                  <Home className="w-4 h-4 mr-2" />
                  Go to Threads
                </Button>
              </div>
            </div>
          </AlertDescription>

          {/* Close Button (for dismissible statuses) */}
          {status === 'read-only' && (
            <button
              onClick={() => setShowDetails(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-300 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </Alert>

        {/* Additional Context for Collaborators */}
        {status === 'archived' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mb-4"
          >
            <Alert className="bg-gray-800/50 border-gray-700">
              <Info className="w-4 h-4 text-blue-400" />
              <AlertDescription>
                <p className="text-sm text-gray-300">
                  <span className="font-medium">For Collaborators:</span> You can still view the thread content,
                  but cannot add new messages or make changes. Contact the thread owner if you need the thread to be restored.
                </p>
              </AlertDescription>
            </Alert>
          </motion.div>
        )}

        {status === 'deleted' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mb-4"
          >
            <Alert className="bg-red-900/20 border-red-800/30">
              <AlertCircle className="w-4 h-4 text-red-400" />
              <AlertDescription>
                <p className="text-sm text-red-300">
                  This thread no longer exists. If you believe this was done in error,
                  please contact your administrator or the thread owner.
                </p>
              </AlertDescription>
            </Alert>
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  )
}