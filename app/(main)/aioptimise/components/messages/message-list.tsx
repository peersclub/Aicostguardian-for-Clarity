import React, { useMemo, memo, useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Loader2,
    Leaf,
    Bot,
    Code,
    FileText,
    Lightbulb,
    MessageSquare,
    Sparkles,
    Command,
    ArrowDown
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Message, Thread, Collaborator } from '../../types'
import { MessageComponent, MemoizedMessageComponent } from './message'
import { UserProfileDialog } from './user-profile-dialog'
import { CanvasView } from '../shared/canvas-view'
import { MessageSkeleton } from '@/components/ui/skeleton'

interface MessageListProps {
    messages: Message[]
    isLoadingOlderMessages: boolean
    isLoadingThread: boolean
    activeTab: 'chat' | 'canvas'
    currentThread: Thread | null
    session: any
    user: any
    isStreaming: boolean
    onlineUsers: any[]
    onQuickStart: (prompt: string) => void
    chatContainerRef: React.RefObject<HTMLDivElement>
    onDeleteMessage: (messageId: string) => void
    onSaveMessage: (messageId: string) => void
    onCopyMessage: (content: string) => void
    onEditMessage: (message: Message) => void
    onPinMessage: (messageId: string) => void
    onReaction: (messageId: string, emoji: string) => void
    onReply: (message: Message) => void
    highlightedMessageId?: string | null
    onUpdateThread?: (threadId: string, updates: any) => Promise<void>
    onMessageStatusClick?: (message: Message) => void
    onRemindMessage?: (messageId: string) => void
}

const quickStartOptions = [
    {
        icon: Code,
        title: 'Generate Code',
        description: 'Create components, functions, or scripts',
        prompt: 'Help me create a new React component with TypeScript',
        color: 'text-emerald-400',
        bgColor: 'bg-emerald-500/10 hover:bg-emerald-500/20'
    },
    {
        icon: FileText,
        title: 'Document Analysis',
        description: 'Summarize or explain documents',
        prompt: 'Help me analyze and summarize this document',
        color: 'text-blue-400',
        bgColor: 'bg-blue-500/10 hover:bg-blue-500/20'
    },
    {
        icon: Lightbulb,
        title: 'Brainstorm Ideas',
        description: 'Generate creative solutions',
        prompt: 'Help me brainstorm ideas for my project',
        color: 'text-amber-400',
        bgColor: 'bg-amber-500/10 hover:bg-amber-500/20'
    },
    {
        icon: Sparkles,
        title: 'Optimize & Improve',
        description: 'Refactor or enhance existing code',
        prompt: 'Help me optimize and improve this code',
        color: 'text-purple-400',
        bgColor: 'bg-purple-500/10 hover:bg-purple-500/20'
    }
]

const ThreadEmptyState = ({ organizationName, userName, onQuickStart }: { organizationName: string, userName: string | null, onQuickStart: (prompt: string) => void }) => {
    return (
        <div className="flex flex-col items-center justify-center p-6 md:p-8 text-center space-y-6 animate-in fade-in zoom-in duration-500">
            {/* Animated Bot Icon */}
            <div className="relative">
                <motion.div
                    className="absolute inset-0 bg-indigo-500/20 blur-2xl rounded-full"
                    animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
                    transition={{ duration: 3, repeat: Infinity }}
                />
                <motion.div
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <Bot className="w-14 h-14 md:w-16 md:h-16 text-indigo-400 relative z-10" />
                </motion.div>
            </div>

            {/* Welcome Text */}
            <div className="space-y-2">
                <h3 className="text-lg md:text-xl font-semibold text-white">
                    {userName ? `Welcome back, ${userName.split(' ')[0]}!` : `Welcome to ${organizationName}`}
                </h3>
                <p className="text-sm text-gray-400 max-w-md mx-auto">
                    Start a conversation with AI. Choose a quick action below or type your own message.
                </p>
            </div>

            {/* Quick Start Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl w-full">
                {quickStartOptions.map((option, index) => (
                    <motion.button
                        key={option.title}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 + index * 0.05 }}
                        onClick={() => onQuickStart(option.prompt)}
                        className={`p-4 ${option.bgColor} border border-gray-700/50 rounded-xl text-left transition-all group hover:border-gray-600`}
                    >
                        <div className="flex items-center gap-2.5 mb-1.5">
                            <option.icon className={`w-4 h-4 ${option.color}`} />
                            <span className="font-medium text-white text-sm">{option.title}</span>
                        </div>
                        <p className="text-xs text-gray-400 group-hover:text-gray-300">
                            {option.description}
                        </p>
                    </motion.button>
                ))}
            </div>

            {/* Keyboard Hint */}
            <div className="flex items-center gap-2 text-xs text-gray-500">
                <div className="flex items-center gap-1 px-2 py-1 bg-surface-2/50 rounded border border-subtle">
                    <Command className="w-3 h-3" />
                    <span>K</span>
                </div>
                <span>to search or start new conversation</span>
            </div>
        </div>
    )
}

export function MessageList({
    messages,
    isLoadingOlderMessages,
    isLoadingThread,
    activeTab,
    currentThread,
    session,
    user,
    isStreaming,
    onlineUsers,
    onQuickStart,
    chatContainerRef,
    onDeleteMessage,
    onSaveMessage,
    onCopyMessage,
    onEditMessage,
    onPinMessage,
    onReaction,
    onReply,
    highlightedMessageId,
    onUpdateThread,
    onMessageStatusClick,
    onRemindMessage
}: MessageListProps) {
    const [showScrollButton, setShowScrollButton] = useState(false)
    const userScrolledUpRef = useRef(false)
    const lastMessageCountRef = useRef(messages?.length || 0)
    const [selectedProfileUser, setSelectedProfileUser] = useState<Collaborator | null>(null)

    const handleUserClick = useCallback((username: string) => {
        if (!currentThread?.collaborators) return

        // Find collaborator case-insensitive
        const collaborator = (currentThread.collaborators as any[]).find((c: any) => {
            const cName = c.user?.name || c.name || c.email || '';
            return cName.toLowerCase() === username.toLowerCase();
        });

        if (collaborator) {
            const normalizedCollaborator = {
                id: collaborator.id,
                userId: collaborator.userId || collaborator.id,
                role: collaborator.role || 'VIEWER',
                user: collaborator.user || { name: collaborator.name, image: collaborator.avatar },
                email: collaborator.email || collaborator.user?.email,
                name: collaborator.name || collaborator.user?.name
            } as Collaborator;
            setSelectedProfileUser(normalizedCollaborator);
        } else {
            console.warn('User not found:', username);
        }
    }, [currentThread?.collaborators]);

    // Helper to check if user is near bottom
    const checkDistanceFromBottom = useCallback(() => {
        if (!chatContainerRef.current) return

        const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current
        const distanceFromBottom = scrollHeight - scrollTop - clientHeight

        // Consider "scrolled up" if more than 100px from bottom
        const isScrolledUp = distanceFromBottom > 100
        setShowScrollButton(isScrolledUp)
        userScrolledUpRef.current = isScrolledUp
    }, [chatContainerRef])

    // Scroll to bottom helper
    const scrollToBottom = useCallback((smooth = true) => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTo({
                top: chatContainerRef.current.scrollHeight,
                behavior: smooth ? 'smooth' : 'auto'
            })
            // Reset state
            userScrolledUpRef.current = false
            setShowScrollButton(false)
        }
    }, [chatContainerRef])

    // Effect: Handle Scroll Events to detect user scroll
    useEffect(() => {
        const container = chatContainerRef.current
        if (!container) return

        const handleScroll = () => {
            checkDistanceFromBottom()
        }

        container.addEventListener('scroll', handleScroll)
        return () => container.removeEventListener('scroll', handleScroll)
    }, [chatContainerRef, checkDistanceFromBottom])

    // Effect: Auto-scroll on new messages or streaming
    useEffect(() => {
        // If we are streaming OR a new message arrived
        const hasNewMessages = (messages?.length || 0) > lastMessageCountRef.current

        // Update ref
        lastMessageCountRef.current = messages?.length || 0

        // Only auto-scroll if user hasn't manually scrolled up
        if ((hasNewMessages || isStreaming) && !userScrolledUpRef.current) {
            // Use requestAnimationFrame for smooth, throttled scrolling during streaming
            if (isStreaming) {
                requestAnimationFrame(() => scrollToBottom(false))
            } else {
                scrollToBottom(true)
            }
        }
    }, [messages, isStreaming, scrollToBottom])

    // Initial scroll on mount/thread change
    useEffect(() => {
        if (!isLoadingOlderMessages && !isLoadingThread) {
            // giving a small delay to ensure rendering is complete
            const timer = setTimeout(() => {
                if (!userScrolledUpRef.current) {
                    scrollToBottom(false)
                }
            }, 100)
            return () => clearTimeout(timer)
        }
    }, [currentThread?.id, isLoadingOlderMessages, isLoadingThread, scrollToBottom])

    return (
        <div className="relative h-full flex-1 flex flex-col min-h-0">
            <div
                ref={chatContainerRef}
                className="flex-1 overflow-y-auto overflow-x-hidden scroll-smooth"
                style={{ height: 'calc(100vh - 140px)' }}
            >
                {/* Thread transition wrapper - triggers smooth animation on thread switch */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentThread?.id ?? 'no-thread'}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        className="max-w-4xl mx-auto px-6 py-8"
                    >
                        {isLoadingOlderMessages && (
                            <div className="flex justify-center py-4 mb-4">
                                <div className="flex items-center gap-2 text-gray-400 text-sm">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>Loading older messages...</span>
                                </div>
                            </div>
                        )}

                        <AnimatePresence mode="wait">
                            {isLoadingThread && (
                                <motion.div
                                    key="loading-skeleton"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="space-y-2"
                                >
                                    <MessageSkeleton isUser={true} />
                                    <MessageSkeleton isUser={false} />
                                    <MessageSkeleton isUser={true} />
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <AnimatePresence mode="wait">
                            {!isLoadingThread && (messages?.length ?? 0) === 0 && (
                                <motion.div
                                    key="empty-state"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ duration: 0.3, ease: "easeOut" }}
                                >
                                    <ThreadEmptyState
                                        organizationName={
                                            (session?.user as any)?.organizationName ||
                                            (session?.user as any)?.organization?.name ||
                                            (user.email?.split('@')[1]?.split('.')[0]) ||
                                            'AIOptimise'
                                        }
                                        userName={user.name}
                                        onQuickStart={onQuickStart}
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <AnimatePresence mode="sync">
                            {activeTab === 'chat' ? (
                                <div className="space-y-6 pb-4">
                                    {messages.map((message, index) => (
                                        <motion.div
                                            key={message.id}
                                            id={`message-${message.id}`}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{
                                                duration: 0.2,
                                                ease: "easeOut"
                                            }}
                                        >
                                            <MessageComponent
                                                message={message}
                                                user={user}
                                                isHighlighted={highlightedMessageId === message.id}
                                                onCopy={onCopyMessage}
                                                onEdit={onEditMessage}
                                                onDelete={onDeleteMessage}
                                                onPin={onPinMessage}
                                                onReaction={onReaction}
                                                onReply={onReply}
                                                onSave={onSaveMessage}
                                                onRemind={onRemindMessage}
                                                onMessageStatusClick={onMessageStatusClick}
                                                onUserClick={handleUserClick}
                                            />
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <motion.div
                                    key="canvas-view"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ duration: 0.3 }}
                                    className="h-full"
                                >
                                    <CanvasView
                                        content={currentThread?.canvas || null}
                                        threadId={currentThread?.id || ''}
                                        onSave={async (content) => {
                                            if (currentThread?.id && onUpdateThread) {
                                                await onUpdateThread(currentThread.id, { canvas: content });
                                            }
                                        }}
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Scroll to Bottom Button */}
            <AnimatePresence>
                {showScrollButton && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute bottom-6 right-6 z-20"
                    >
                        <Button
                            size="icon"
                            className="rounded-full h-10 w-10 bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/20"
                            onClick={() => scrollToBottom(true)}
                        >
                            <ArrowDown className="h-5 w-5 text-white" />
                        </Button>
                    </motion.div>
                )}
            </AnimatePresence>

            <UserProfileDialog
                isOpen={!!selectedProfileUser}
                onClose={() => setSelectedProfileUser(null)}
                user={selectedProfileUser}
            />
        </div>
    )
}

export const MemoizedMessageList = memo(MessageList);
