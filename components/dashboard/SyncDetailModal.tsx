'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, Loader2, X, Terminal, ArrowRight } from 'lucide-react'

interface SyncLog {
    id: string
    message: string
    status: 'pending' | 'success' | 'error'
    timestamp: string
}

interface SyncDetailModalProps {
    isOpen: boolean
    onClose: () => void
    onComplete: () => void
    isLoading: boolean
    logs: SyncLog[]
}

export function SyncDetailModal({ isOpen, onClose, onComplete, isLoading, logs }: SyncDetailModalProps) {
    const [showAck, setShowAck] = useState(false)

    useEffect(() => {
        if (!isLoading && logs.length > 0) {
            // Show acknowledgement button after sync finishes
            const timer = setTimeout(() => setShowAck(true), 500)
            return () => clearTimeout(timer)
        }
        if (isLoading) {
            setShowAck(false)
        }
    }, [isLoading, logs])

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                        onClick={isLoading ? undefined : onClose}
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-background rounded-xl border shadow-2xl z-50 overflow-hidden"
                    >
                        <div className="p-6 border-b bg-muted/30">
                            <h2 className="text-lg font-semibold flex items-center gap-2">
                                <Terminal className="w-5 h-5 text-primary" />
                                Synchronizing Data
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                Fetching latest usage metrics from configured providers...
                            </p>
                        </div>

                        <div className="p-0 bg-black text-green-400 font-mono text-sm max-h-[300px] overflow-y-auto">
                            <div className="p-4 space-y-2">
                                {logs.map((log) => (
                                    <div key={log.id} className="flex items-start gap-3">
                                        <span className="text-gray-500 shrink-0 select-none">
                                            {new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                        </span>
                                        <span className="flex-1 break-words">
                                            {log.message}
                                        </span>
                                        {log.status === 'pending' && <Loader2 className="w-3 h-3 animate-spin mt-1" />}
                                        {log.status === 'success' && <CheckCircle className="w-3 h-3 text-green-500 mt-1" />}
                                    </div>
                                ))}
                                {isLoading && (
                                    <div className="flex items-center gap-2 text-gray-400 animate-pulse">
                                        <span className="w-2 h-4 bg-gray-400 block animate-blink" />
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="p-6 border-t bg-muted/30 flex justify-end">
                            {!isLoading && showAck ? (
                                <button
                                    onClick={onComplete}
                                    className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium flex items-center gap-2"
                                >
                                    I got it <ArrowRight className="w-4 h-4" />
                                </button>
                            ) : (
                                <div className="text-sm text-muted-foreground flex items-center gap-2">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Processing...
                                </div>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}
