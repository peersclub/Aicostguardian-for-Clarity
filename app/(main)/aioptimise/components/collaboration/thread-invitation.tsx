import React, { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, X, MessageSquare, Users, Shield, Loader2, ArrowRight, Clock, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Thread } from '../../types'
import { formatDistanceToNow } from 'date-fns'

interface ThreadInvitationProps {
    thread: Thread
    onAccept: () => Promise<void>
    onDecline: () => void
    isProcessing: boolean
    onEnterThread?: () => void
}

type InvitationState = 'idle' | 'joining' | 'generatingSummary' | 'showingSummary' | 'entering'

interface ThreadSummary {
    summary: string
    messageCount: number
    participants: string[]
    startedAt: string
    lastActivityAt?: string
}

export function ThreadInvitation({
    thread,
    onAccept,
    onDecline,
    isProcessing,
    onEnterThread
}: ThreadInvitationProps) {
    const [state, setState] = useState<InvitationState>('idle')
    const [summaryData, setSummaryData] = useState<ThreadSummary | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [isEntering, setIsEntering] = useState(false)

    const handleJoin = useCallback(async () => {
        try {
            setState('joining')
            setError(null)

            // First, accept the invitation
            await onAccept()

            // Then, generate the summary
            setState('generatingSummary')

            const response = await fetch(`/api/aioptimise/threads/${thread.id}/summary`)
            if (response.ok) {
                const data = await response.json()
                setSummaryData(data)
                setState('showingSummary')
            } else {
                // If summary fails, still allow entry
                console.warn('Failed to generate summary, proceeding to thread')
                if (onEnterThread) {
                    onEnterThread()
                }
            }
        } catch (err) {
            console.error('Error in join flow:', err)
            setError('Failed to join. Please try again.')
            setState('idle')
        }
    }, [onAccept, thread.id, onEnterThread])

    const handleEnterThread = useCallback(() => {
        setIsEntering(true)
        if (onEnterThread) {
            onEnterThread()
        }
    }, [onEnterThread])

    // Show summary view after joining
    if (state === 'showingSummary' && summaryData) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-gray-50/50 dark:bg-gray-900/50 p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                >
                    <Card className="max-w-lg w-full border-green-200 dark:border-green-900/30 shadow-xl dark:shadow-green-900/10">
                        <CardHeader className="text-center pb-2">
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: 'spring', duration: 0.5 }}
                                className="mx-auto w-12 h-12 bg-green-100 dark:bg-green-900/50 rounded-full flex items-center justify-center mb-4"
                            >
                                <Check className="w-6 h-6 text-green-600 dark:text-green-400" />
                            </motion.div>
                            <CardTitle className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                                You've Joined "{thread.title || 'Untitled Conversation'}"
                            </CardTitle>
                            <CardDescription className="text-gray-500 dark:text-gray-400">
                                Here's what you need to know
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-4">
                            {/* AI Summary */}
                            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 rounded-xl border border-indigo-100 dark:border-indigo-900/30 p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <Sparkles className="w-4 h-4 text-indigo-500" />
                                    <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">AI Summary</span>
                                </div>
                                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                                    {summaryData.summary}
                                </p>
                            </div>

                            {/* Quick Stats */}
                            <div className="grid grid-cols-3 gap-3">
                                <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-3 text-center">
                                    <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                        {summaryData.messageCount}
                                    </div>
                                    <div className="text-xs text-gray-500">Messages</div>
                                </div>
                                <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-3 text-center">
                                    <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                        {summaryData.participants.length}
                                    </div>
                                    <div className="text-xs text-gray-500">Participants</div>
                                </div>
                                <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-3 text-center">
                                    <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                        {summaryData.startedAt ? formatDistanceToNow(new Date(summaryData.startedAt), { addSuffix: false }) : 'N/A'}
                                    </div>
                                    <div className="text-xs text-gray-500">Duration</div>
                                </div>
                            </div>

                            {/* Participants List */}
                            {summaryData.participants.length > 0 && (
                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                    <Users className="w-4 h-4" />
                                    <span>With: {summaryData.participants.slice(0, 3).join(', ')}{summaryData.participants.length > 3 ? ` +${summaryData.participants.length - 3} more` : ''}</span>
                                </div>
                            )}
                        </CardContent>

                        <CardFooter>
                            <Button
                                onClick={handleEnterThread}
                                disabled={isEntering}
                                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg shadow-indigo-500/20"
                                size="lg"
                            >
                                {isEntering ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Loading...
                                    </>
                                ) : (
                                    <>
                                        Enter Conversation
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </>
                                )}
                            </Button>
                        </CardFooter>
                    </Card>
                </motion.div>
            </div>
        )
    }

    // Show loading states
    if (state === 'joining' || state === 'generatingSummary') {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-gray-50/50 dark:bg-gray-900/50 p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center"
                >
                    <div className="mx-auto w-16 h-16 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center mb-4">
                        <Loader2 className="w-8 h-8 text-indigo-600 dark:text-indigo-400 animate-spin" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                        {state === 'joining' ? 'Joining conversation...' : 'Preparing your overview...'}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        {state === 'generatingSummary' ? 'AI is creating a summary for you' : 'Please wait a moment'}
                    </p>
                </motion.div>
            </div>
        )
    }

    // Default invitation view
    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-gray-50/50 dark:bg-gray-900/50 p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
            >
                <Card className="max-w-md w-full border-indigo-100 dark:border-indigo-900/30 shadow-xl dark:shadow-indigo-900/10">
                    <CardHeader className="text-center pb-2">
                        <div className="mx-auto w-12 h-12 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center mb-4">
                            <Users className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <CardTitle className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                            Invitation to Collaborate
                        </CardTitle>
                        <CardDescription className="text-gray-500 dark:text-gray-400">
                            You've been invited to join a conversation
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-6">
                        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4 shadow-sm">
                            <div className="flex items-start gap-3">
                                <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 rounded-lg">
                                    <MessageSquare className="w-5 h-5 text-indigo-500" />
                                </div>
                                <div>
                                    <h3 className="font-medium text-gray-900 dark:text-gray-100">
                                        {thread.title || "Untitled Conversation"}
                                    </h3>
                                    {thread.topic && (
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                            {thread.topic}
                                        </p>
                                    )}
                                    <div className="flex items-center gap-2 mt-3 text-xs text-gray-400">
                                        <span className="flex items-center gap-1">
                                            <Shield className="w-3 h-3" />
                                            Private Thread
                                        </span>
                                        <span>•</span>
                                        <span className="flex items-center gap-1">
                                            <Users className="w-3 h-3" />
                                            {thread.collaborators?.length || 0} Members
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {error && (
                            <div className="text-sm text-red-500 text-center p-2 bg-red-50 dark:bg-red-950/20 rounded-lg">
                                {error}
                            </div>
                        )}

                        <div className="text-center space-y-2">
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                                Joining this thread will give you access to the full conversation history and allow you to collaborate in real-time.
                            </p>
                        </div>
                    </CardContent>

                    <CardFooter className="flex flex-col gap-3">
                        <Button
                            onClick={handleJoin}
                            disabled={isProcessing || state !== 'idle'}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20"
                            size="lg"
                        >
                            {isProcessing ? (
                                <>Processing...</>
                            ) : (
                                <>
                                    <Check className="w-4 h-4 mr-2" />
                                    Join Conversation
                                </>
                            )}
                        </Button>
                        <Button
                            onClick={onDecline}
                            disabled={isProcessing || state !== 'idle'}
                            variant="ghost"
                            className="w-full text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
                        >
                            No, thanks
                        </Button>
                    </CardFooter>
                </Card>
            </motion.div>
        </div>
    )
}
