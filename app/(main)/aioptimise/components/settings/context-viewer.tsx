'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/cjs/styles/prism'
import {
  FileText, Minimize2, Download, Clock, Zap,
  AlertCircle, Check, Loader2, Eye, EyeOff, Copy,
  TrendingDown, BarChart3, X
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import { formatDistanceToNow } from 'date-fns'

interface ContextViewerProps {
  threadId: string
  isOpen: boolean
  onClose: () => void
}

interface CompressionStats {
  compressionCount: number
  lastCompressedAt?: string
  originalTokens?: number
  compressedTokens?: number
  compressionHistory: any[]
  messageCount: number
  hasContext: boolean
}

interface ContextData {
  contextMarkdown?: string
  compressedContext?: string
  originalTokens?: number
  compressedTokens?: number
}

export function ContextViewer({ threadId, isOpen, onClose }: ContextViewerProps) {
  const [loading, setLoading] = useState(false)
  const [compressing, setCompressing] = useState(false)
  const [stats, setStats] = useState<CompressionStats | null>(null)
  const [contextData, setContextData] = useState<ContextData | null>(null)
  const [activeTab, setActiveTab] = useState<'full' | 'compressed'>('full')
  const [showRaw, setShowRaw] = useState(false)

  const fetchContextData = useCallback(async () => {
    setLoading(true)
    try {
      // ⚡ OPTIMIZATION: Single API call with stats included
      // This eliminates the 400-600ms waterfall from 2 sequential calls
      const response = await fetch(`/api/aioptimise/threads/${threadId}/context?includeStats=true`)

      if (response.ok) {
        const data = await response.json()

        // Handle the new combined response format
        if (data.context && data.stats) {
          // New optimized format: { context, stats }
          setContextData(data.context)
          setStats(data.stats)
        } else {
          // Legacy format: just context (backward compatible)
          setContextData(data)
        }
      } else {
        const error = await response.json().catch(() => ({ error: 'Failed to load context' }))
        console.error('Failed to fetch context:', response.status, error)
        toast.error(error.error || `Failed to load context (${response.status})`)
      }
    } catch (error) {
      console.error('Failed to fetch context:', error)
      toast.error('Failed to load context')
    } finally {
      setLoading(false)
    }
  }, [threadId])

  // Fetch context and stats in a SINGLE optimized API call
  useEffect(() => {
    if (isOpen && threadId) {
      fetchContextData()
    }
  }, [isOpen, threadId, fetchContextData])

  // Legacy function kept for compression refresh
  const fetchStats = async () => {
    try {
      const response = await fetch(`/api/aioptimise/threads/${threadId}/context/compress`)
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error('Failed to fetch compression stats:', error)
    }
  }

  const handleCompress = async () => {
    setCompressing(true)
    try {
      const response = await fetch(`/api/aioptimise/threads/${threadId}/context/compress`, {
        method: 'POST'
      })

      if (!response.ok) {
        throw new Error('Compression failed')
      }

      const result = await response.json()

      toast.success(
        `Context compressed! Saved ${result.stats.tokensSaved} tokens (${result.stats.compressionRatio})`
      )

      // Refresh data
      await fetchContextData()
      await fetchStats()

      // Switch to compressed tab
      setActiveTab('compressed')
    } catch (error) {
      console.error('Compression error:', error)
      toast.error('Failed to compress context')
    } finally {
      setCompressing(false)
    }
  }

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text)
    toast.success(`${type} context copied to clipboard`)
  }

  const downloadContext = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success('Context downloaded')
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl h-[85vh] flex flex-col dialog-surface">
        <DialogHeader className="flex-shrink-0 border-b border-subtle pb-4">
          <DialogTitle className="text-xl font-semibold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-purple-400" />
            Thread Context
          </DialogTitle>
          <DialogDescription className="text-gray-400 mt-1">
            View and manage your conversation context similar to Claude Code's CLAUDE.md
          </DialogDescription>

          {/* Stats Bar */}
          {stats && (
            <div className="grid grid-cols-4 gap-3 mt-4">
              <div className="bg-surface-2/50 rounded-token-md p-3 border border-subtle">
                <div className="flex items-center gap-2 text-xs text-gray-400 mb-1">
                  <BarChart3 className="w-3 h-3" />
                  Messages
                </div>
                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                  {stats.messageCount}
                </div>
              </div>
              <div className="bg-surface-2/50 rounded-token-md p-3 border border-subtle">
                <div className="flex items-center gap-2 text-xs text-gray-400 mb-1">
                  <Zap className="w-3 h-3" />
                  Original Tokens
                </div>
                <div className="text-lg font-semibold text-blue-400">
                  {stats.originalTokens?.toLocaleString() || 'N/A'}
                </div>
              </div>
              <div className="bg-surface-2/50 rounded-token-md p-3 border border-subtle">
                <div className="flex items-center gap-2 text-xs text-gray-400 mb-1">
                  <TrendingDown className="w-3 h-3" />
                  Compressed Tokens
                </div>
                <div className="text-lg font-semibold text-green-400">
                  {stats.compressedTokens?.toLocaleString() || 'N/A'}
                </div>
              </div>
              <div className="bg-surface-2/50 rounded-token-md p-3 border border-subtle">
                <div className="flex items-center gap-2 text-xs text-gray-400 mb-1">
                  <Minimize2 className="w-3 h-3" />
                  Compressed
                </div>
                <div className="text-lg font-semibold text-purple-400">
                  {stats.compressionCount}x
                </div>
              </div>
            </div>
          )}
        </DialogHeader>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'full' | 'compressed')} className="h-full flex flex-col">
            <div className="flex items-center justify-between px-1 py-2 flex-shrink-0">
              <TabsList className="bg-surface-2/50 border border-subtle">
                <TabsTrigger value="full" className="data-[state=active]:bg-surface-3">
                  Full Context
                </TabsTrigger>
                <TabsTrigger
                  value="compressed"
                  className="data-[state=active]:bg-surface-3"
                  disabled={!contextData?.compressedContext}
                >
                  Compressed
                </TabsTrigger>
              </TabsList>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={() => setShowRaw(!showRaw)}
                  className="bg-surface-2/50 border-subtle hover:bg-surface-3"
                >
                  {showRaw ? <Eye className="w-4 h-4 mr-2" /> : <EyeOff className="w-4 h-4 mr-2" />}
                  {showRaw ? 'Preview' : 'Raw'}
                </Button>

                <Button
                  size="sm"
                  onClick={handleCompress}
                  disabled={compressing || !stats?.hasContext}
                  className="bg-purple-900/30 border-purple-700 hover:bg-purple-900/50 text-purple-300"
                >
                  {compressing ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Minimize2 className="w-4 h-4 mr-2" />
                  )}
                  Compress Context
                </Button>
              </div>
            </div>

            <TabsContent value="full" className="flex-1 overflow-hidden mt-0">
              <div className="h-full overflow-y-auto bg-surface-2/30 rounded-token-md border border-subtle p-4">
                {loading ? (
                  <div className="flex items-center justify-center h-full">
                    <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
                  </div>
                ) : contextData?.contextMarkdown ? (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <Badge>
                        {formatBytes(contextData.contextMarkdown.length)} • {contextData.originalTokens?.toLocaleString()} tokens
                      </Badge>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => copyToClipboard(contextData.contextMarkdown!, 'Full')}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => downloadContext(contextData.contextMarkdown!, 'context.md')}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {showRaw ? (
                      <pre className="text-xs text-gray-300 font-mono whitespace-pre-wrap">
                        {contextData.contextMarkdown}
                      </pre>
                    ) : (
                      <div className="prose prose-invert prose-sm max-w-none">
                        <ReactMarkdown
                          components={{
                            code({ node, inline, className, children, ...props }: any) {
                              const match = /language-(\w+)/.exec(className || '')
                              return !inline && match ? (
                                <SyntaxHighlighter
                                  style={oneDark}
                                  language={match[1]}
                                  PreTag="div"
                                  {...props}
                                >
                                  {String(children).replace(/\n$/, '')}
                                </SyntaxHighlighter>
                              ) : (
                                <code className={className} {...props}>
                                  {children}
                                </code>
                              )
                            }
                          }}
                        >
                          {contextData.contextMarkdown}
                        </ReactMarkdown>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-gray-400">
                    <FileText className="w-12 h-12 mb-3 opacity-50" />
                    <p>No context available yet</p>
                    <p className="text-sm text-gray-500 mt-2">
                      Context will be generated from your messages
                    </p>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="compressed" className="flex-1 overflow-hidden mt-0">
              <div className="h-full overflow-y-auto bg-surface-2/30 rounded-token-md border border-subtle p-4">
                {contextData?.compressedContext ? (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Badge>
                          {formatBytes(contextData.compressedContext.length)} • {contextData.compressedTokens?.toLocaleString()} tokens
                        </Badge>
                        {stats?.lastCompressedAt && (
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDistanceToNow(new Date(stats.lastCompressedAt), { addSuffix: true })}
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => copyToClipboard(contextData.compressedContext!, 'Compressed')}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => downloadContext(contextData.compressedContext!, 'context-compressed.md')}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {showRaw ? (
                      <pre className="text-xs text-gray-300 font-mono whitespace-pre-wrap">
                        {contextData.compressedContext}
                      </pre>
                    ) : (
                      <div className="prose prose-invert prose-sm max-w-none">
                        <ReactMarkdown
                          components={{
                            code({ node, inline, className, children, ...props }: any) {
                              const match = /language-(\w+)/.exec(className || '')
                              return !inline && match ? (
                                <SyntaxHighlighter
                                  style={oneDark}
                                  language={match[1]}
                                  PreTag="div"
                                  {...props}
                                >
                                  {String(children).replace(/\n$/, '')}
                                </SyntaxHighlighter>
                              ) : (
                                <code className={className} {...props}>
                                  {children}
                                </code>
                              )
                            }
                          }}
                        >
                          {contextData.compressedContext}
                        </ReactMarkdown>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-gray-400">
                    <Minimize2 className="w-12 h-12 mb-3 opacity-50" />
                    <p>No compressed context yet</p>
                    <p className="text-sm text-gray-500 mt-2">
                      Click "Compress Context" to create a compressed version
                    </p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Compression History */}
        {stats && stats.compressionHistory.length > 0 && (
          <div className="flex-shrink-0 border-t border-subtle pt-4 mt-4">
            <div className="text-xs font-semibold text-gray-400 mb-2">Compression History</div>
            <div className="max-h-24 overflow-y-auto space-y-1">
              {stats.compressionHistory.slice().reverse().map((entry: any, index: number) => (
                <div
                  key={index}
                  className="text-xs text-gray-500 bg-surface-2/30 rounded px-2 py-1 flex items-center justify-between"
                >
                  <span>{new Date(entry.timestamp).toLocaleString()}</span>
                  <span className="text-green-400">
                    {entry.originalTokens} → {entry.compressedTokens} tokens
                    ({Math.round((entry.compressedTokens / entry.originalTokens) * 100)}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
