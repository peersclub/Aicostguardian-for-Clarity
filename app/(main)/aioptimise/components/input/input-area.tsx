import React, { useRef, memo, useState, useEffect } from 'react'
import Link from 'next/link'
import { Paperclip, MessageSquare, MessageSquareOff, Settings, Users, Plus, Mic, X, Key, AlertTriangle, User as UserIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import { getUserColorStyles } from '@/lib/color-utils'
import { AdvancedInput } from './advanced-input'
import { SmartSendButton } from './SmartSendButton'
import { TypingIndicator } from './TypingIndicator'
import { Attachment, Thread, PromptAnalysis, Collaborator } from '../../types'
import { PromptAnalyzer } from '../settings/prompt-analyzer'
import { FileStagingArea } from './file-staging-area'

interface InputAreaProps {
    input: string
    setInput: (value: string) => void
    useAdvancedInput: boolean
    setUseAdvancedInput: (value: boolean) => void
    isAbsorberMode: boolean
    toggleAbsorberMode: (value: boolean) => void
    isLoading: boolean
    isStreaming: boolean
    isRecording: boolean
    selectedMode: string
    currentThread?: Thread
    attachments: Attachment[]
    typingUsers: { userName: string }[]
    collaborators?: Collaborator[]
    onSend: (content: string, mode: string) => void
    onAttach: (files: File[]) => void
    onRemoveAttachment: (id: string) => void
    onRecord: (isRecording: boolean) => void
    onInvite: (userId: string) => Promise<void>
    startTyping: () => void
    stopTyping: () => void
    isAnalyzingPrompt: boolean
    promptAnalysis: PromptAnalysis | null
    editingMessageId?: string | null
    onCancelEdit?: () => void
    hasApiKeys?: boolean // Whether user has configured API keys
    uploadProgress?: { [key: string]: number }
    children?: React.ReactNode
}

export function InputArea({
    input,
    setInput,
    useAdvancedInput,
    setUseAdvancedInput,
    isAbsorberMode,
    toggleAbsorberMode,
    isLoading,
    isStreaming,
    isRecording,
    selectedMode,
    currentThread,
    attachments,
    typingUsers,
    collaborators = [],
    onSend,
    onAttach,
    onRemoveAttachment,
    onRecord,
    onInvite,
    startTyping,
    stopTyping,
    isAnalyzingPrompt,
    promptAnalysis,
    editingMessageId,
    onCancelEdit,
    hasApiKeys = true,
    uploadProgress,
    children
}: InputAreaProps) {
    const textareaRef = useRef<HTMLTextAreaElement>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Mention state
    const [isMentionOpen, setIsMentionOpen] = useState(false)
    const [mentionQuery, setMentionQuery] = useState('')
    const [mentionCursorPos, setMentionCursorPos] = useState<number | null>(null)

    // Handle input change to detect mentions
    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newValue = e.target.value
        setInput(newValue)

        if (newValue.length > 0) {
            startTyping()
        }

        // Check for mention trigger
        const cursorPosition = e.target.selectionStart
        const textBeforeCursor = newValue.slice(0, cursorPosition)
        const lastAtSymbolIndex = textBeforeCursor.lastIndexOf('@')

        if (lastAtSymbolIndex !== -1) {
            // Check if there's a space before the @ (or it's the start of the string)
            const isStartOfLine = lastAtSymbolIndex === 0
            const hasSpaceBefore = lastAtSymbolIndex > 0 && /\s/.test(textBeforeCursor[lastAtSymbolIndex - 1])

            if (isStartOfLine || hasSpaceBefore) {
                // Check if there are any spaces between @ and cursor (allow searching names with spaces? usually simplified to no spaces first)
                // For now, let's look for simple implementation: trigger if we are typing a name
                const query = textBeforeCursor.slice(lastAtSymbolIndex + 1)

                // If query doesn't contain newline, show mention list
                if (!query.includes('\n')) {
                    setMentionQuery(query)
                    setMentionCursorPos(lastAtSymbolIndex)
                    setIsMentionOpen(true)
                    return
                }
            }
        }

        setIsMentionOpen(false)
        setMentionCursorPos(null)
    }

    const handleSelectUser = (userName: string) => {
        if (mentionCursorPos === null || !textareaRef.current) return

        const beforeMention = input.slice(0, mentionCursorPos)
        // We replace everything from mentionCursorPos (@) to current cursor
        // But we need to know where the current cursor is.
        // Simplified: replace @query with @UserName 
        const afterMention = input.slice(textareaRef.current.selectionStart)

        const newValue = `${beforeMention}@${userName} ${afterMention}`
        setInput(newValue)
        setIsMentionOpen(false)
        setMentionCursorPos(null)

        // Focus back to textarea
        setTimeout(() => {
            if (textareaRef.current) {
                textareaRef.current.focus()
            }
        }, 0)
    }

    const filteredCollaborators = collaborators?.filter(c =>
        c.user?.name?.toLowerCase().includes(mentionQuery.toLowerCase()) ||
        c.email.toLowerCase().includes(mentionQuery.toLowerCase())
    ) || []

    return (
        <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md">
            <div className="max-w-4xl mx-auto">
                {/* Prompt Analyzer */}
                <PromptAnalyzer
                    prompt={input}
                    isAnalyzing={isAnalyzingPrompt}
                    analysis={promptAnalysis}
                    mode={selectedMode}
                />

                {/* No API Keys Warning */}
                {!hasApiKeys && (
                    <div className="mx-4 mb-3 px-4 py-3 bg-yellow-500/10 border border-yellow-500/30 rounded-xl">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-yellow-500/20 rounded-lg">
                                <Key className="w-4 h-4 text-yellow-400" />
                            </div>
                            <div className="flex-1">
                                <h4 className="text-sm font-medium text-yellow-300">No API Keys Configured</h4>
                                <p className="text-xs text-yellow-400/80">Add your AI provider API keys to start chatting</p>
                            </div>
                            <Link
                                href="/settings/api-keys"
                                className="px-3 py-1.5 bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-500/40 rounded-lg text-sm font-medium text-yellow-300 transition-colors flex items-center gap-1.5"
                            >
                                <Key className="w-3.5 h-3.5" />
                                Add Keys
                            </Link>
                        </div>
                    </div>
                )}

                {/* Typing Indicator */}
                {typingUsers.length > 0 && (
                    <div className="px-4 py-2">
                        <TypingIndicator users={typingUsers} />
                    </div>
                )}

                {/* Mode Indicator Banner */}
                {isAbsorberMode && (
                    <div className="mx-4 mb-2 px-3 py-1.5 bg-orange-500/10 border border-orange-500/20 rounded-lg flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Users className="w-3.5 h-3.5 text-orange-400" />
                            <span className="text-xs font-medium text-orange-400">
                                Listen Mode - Chatting with collaborators
                            </span>
                        </div>
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => toggleAbsorberMode(false)}
                            className="h-5 px-2 text-[10px] text-orange-400 hover:text-orange-300"
                        >
                            Switch to AI
                        </Button>
                    </div>
                )}

                {/* Attachments Staging Area (New) */}
                <FileStagingArea
                    attachments={attachments}
                    onRemove={onRemoveAttachment}
                    uploadProgress={uploadProgress}
                />

                {/* Mention Popover */}
                {isMentionOpen && (
                    <div className="absolute bottom-full left-0 mb-2 w-64 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-lg shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-bottom-2">
                        <Command className="border-none">
                            <div className="p-2 text-xs font-medium text-gray-500 border-b border-gray-100 dark:border-gray-800">
                                Mention user
                            </div>
                            <CommandList>
                                {filteredCollaborators.length === 0 ? (
                                    <div className="py-6 text-center text-sm text-gray-500">
                                        No users found
                                    </div>
                                ) : (
                                    filteredCollaborators.map((collaborator) => {
                                        const userId = collaborator.user?.id || collaborator.id;
                                        const colorStyles = getUserColorStyles(userId);
                                        return (
                                            <CommandItem
                                                key={collaborator.id}
                                                onSelect={() => handleSelectUser((collaborator.user?.name || collaborator.email.split('@')[0]).replace(/\s+/g, '_'))}
                                                className="flex items-center gap-2 p-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
                                            >
                                                <Avatar className={cn("h-6 w-6 border", colorStyles.border)}>
                                                    <AvatarImage src={collaborator.user?.image || collaborator.avatar} />
                                                    <AvatarFallback className={cn("text-[10px]", colorStyles.bg, colorStyles.text)}>
                                                        {collaborator.user?.name?.[0]?.toUpperCase() || <UserIcon className="w-3 h-3" />}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex flex-col">
                                                    <span className={cn("text-xs font-medium", colorStyles.text)}>
                                                        {collaborator.user?.name || collaborator.email}
                                                    </span>
                                                    <span className="text-[10px] text-gray-500">
                                                        {collaborator.role.toLowerCase()}
                                                    </span>
                                                </div>
                                            </CommandItem>
                                        )
                                    })
                                )}
                            </CommandList>
                        </Command>
                    </div>
                )}


                {/* Input Container */}
                {useAdvancedInput ? (
                    <div className="relative">
                        {/* Advanced Input Mode Toggle */}
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs text-gray-500 dark:text-gray-400">Advanced Input Mode</span>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setUseAdvancedInput(false)}
                                className="h-6 px-2 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                            >
                                Switch to Basic
                            </Button>
                        </div>
                        <AdvancedInput
                            mode={selectedMode as any}
                            value={input}
                            onChange={(value) => {
                                // For advanced input, we might need to route this through our custom logic if we want mentions there too
                                // But AdvancedInput is a separate component, let's leave it for now or pass props
                                setInput(value)
                                if (value.length > 0) {
                                    startTyping()
                                }
                            }}
                            onSend={() => {
                                onSend(input, selectedMode)
                                stopTyping()
                            }}
                            onAttach={(files) => {
                                onAttach(Array.from(files))
                            }}
                            onRecord={() => onRecord(!isRecording)}
                            isRecording={isRecording}
                            isLoading={isLoading || isStreaming}
                            disabled={isAbsorberMode}
                            placeholder={
                                isAbsorberMode
                                    ? "Listen Mode: Chat with collaborators (AI will not respond)..."
                                    : `Message AI (${selectedMode} mode)...`
                            }
                            attachments={attachments}
                            onRemoveAttachment={onRemoveAttachment}
                            threadId={currentThread?.id}
                            onInvite={onInvite}
                        />
                    </div>
                ) : (
                    <div className="relative border border-gray-200 dark:border-gray-800/50 rounded-xl bg-gray-50/50 dark:bg-gray-900/30 backdrop-blur-sm">
                        <div className="flex items-center px-3 py-3 min-w-0 overflow-hidden gap-2">
                            {/* Consolidated Actions Menu */}
                            <DropdownMenu modal={false}>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        disabled={isLoading || isStreaming}
                                        className="h-8 w-8 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 flex-shrink-0"
                                        title="More options"
                                    >
                                        <Plus className="w-4 h-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="start" className="w-48">
                                    {/* File Upload */}
                                    <DropdownMenuItem
                                        onClick={() => fileInputRef.current?.click()}
                                        className="text-gray-300 hover:text-white focus:text-white cursor-pointer"
                                    >
                                        <Paperclip className="w-4 h-4 mr-2" />
                                        Attach Files
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                        onClick={() => onRecord(!isRecording)}
                                        className="text-gray-300 hover:text-white focus:text-white cursor-pointer"
                                    >
                                        <Mic className="w-4 h-4 mr-2" />
                                        {isRecording ? 'Stop Recording' : 'Voice Input'}
                                    </DropdownMenuItem>

                                    <DropdownMenuSeparator className="bg-gray-700" />

                                    {/* AI Absorber Mode Toggle */}
                                    {currentThread?.id && (
                                        <DropdownMenuItem
                                            onClick={() => toggleAbsorberMode(!isAbsorberMode)}
                                            className={cn(
                                                "cursor-pointer",
                                                isAbsorberMode
                                                    ? "text-orange-400 hover:text-orange-300"
                                                    : "text-gray-300 hover:text-white focus:text-white"
                                            )}
                                        >
                                            {isAbsorberMode ? (
                                                <>
                                                    <MessageSquare className="w-4 h-4 mr-2" />
                                                    Switch to AI Mode
                                                </>
                                            ) : (
                                                <>
                                                    <MessageSquareOff className="w-4 h-4 mr-2" />
                                                    Listen Mode
                                                </>
                                            )}
                                        </DropdownMenuItem>
                                    )}

                                    <DropdownMenuItem
                                        onClick={() => setUseAdvancedInput(true)}
                                        className="text-gray-300 hover:text-white focus:text-white cursor-pointer"
                                    >
                                        <Settings className="w-4 h-4 mr-2" />
                                        Advanced Input
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            {/* Hidden file input */}
                            <input
                                ref={fileInputRef}
                                type="file"
                                multiple
                                accept=".txt,.md,.js,.ts,.jsx,.tsx,.py,.java,.cpp,.c,.cs,.php,.rb,.go,.rs,.swift,.kt,.scala,.sh,.yml,.yaml,.json,.xml,.csv,.pdf,.doc,.docx,.png,.jpg,.jpeg,.gif,.svg"
                                onChange={(e) => {
                                    if (e.target.files) {
                                        onAttach(Array.from(e.target.files))
                                        e.target.value = ''
                                    }
                                }}
                                className="hidden"
                            />

                            {/* Text Input */}
                            <textarea
                                ref={textareaRef}
                                value={input}
                                onChange={handleInputChange}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault()
                                        // If mention is open and we press enter, we might want to select the first user
                                        // But currently Enter sends message.
                                        // Ideally we trap Enter if isMentionOpen.
                                        if (isMentionOpen && filteredCollaborators.length > 0) {
                                            const firstUser = filteredCollaborators[0]
                                            handleSelectUser(firstUser.user?.name || firstUser.email.split('@')[0])
                                            return
                                        }

                                        onSend(input, selectedMode)
                                        stopTyping()
                                    }
                                    if (e.key === 'Escape' && isMentionOpen) {
                                        e.preventDefault()
                                        setIsMentionOpen(false)
                                    }
                                }}
                                onBlur={() => {
                                    stopTyping()
                                    // Delay closing mention so click registers
                                    setTimeout(() => setIsMentionOpen(false), 200)
                                }}
                                placeholder={
                                    isAbsorberMode
                                        ? "Listen Mode: Chat with collaborators..."
                                        : `Message AI...`
                                }
                                className="flex-1 bg-transparent text-gray-900 dark:text-white placeholder-gray-500 resize-none focus:outline-none min-h-[20px] max-h-[120px] py-0 min-w-0 overflow-hidden leading-5"
                                style={{
                                    height: Math.min(Math.max(20, (input?.split('\n').length ?? 1) * 20), 120)
                                }}
                                disabled={isLoading || isStreaming}
                            />

                            {/* Send Actions */}
                            <div className="flex items-center gap-1 flex-shrink-0">
                                {editingMessageId ? (
                                    <div className="flex items-center gap-2">
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={onCancelEdit}
                                            className="h-8 text-xs text-gray-400 hover:text-white"
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            size="sm"
                                            onClick={() => {
                                                onSend(input, selectedMode)
                                                stopTyping()
                                            }}
                                            className="h-8 bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-3"
                                        >
                                            Save
                                        </Button>
                                    </div>
                                ) : (
                                    <SmartSendButton
                                        state={
                                            (!input.trim() && attachments.length === 0) ? 'disabled' :
                                                isLoading ? 'sending' :
                                                    isStreaming ? 'streaming' :
                                                        'idle'
                                        }
                                        onClick={() => {
                                            onSend(input, selectedMode)
                                            stopTyping()
                                        }}
                                        disabled={isLoading || isStreaming}
                                    />
                                )}
                            </div>
                        </div>
                    </div>
                )}
                {children}
            </div>
        </div>
    )
}

export const MemoizedInputArea = memo(InputArea);
