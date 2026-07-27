'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Wifi, WifiOff } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ConnectionBannerProps {
    isConnected: boolean
    className?: string
}

/**
 * Connection Status Banner
 * 
 * Displays a minimal banner when the real-time connection is lost.
 * Auto-dismisses when connection is restored.
 */
export function ConnectionBanner({ isConnected, className }: ConnectionBannerProps) {
    // Debounce disconnection to avoid flicker during brief hiccups
    const [showBanner, setShowBanner] = useState(false)

    useEffect(() => {
        let timeout: NodeJS.Timeout

        if (!isConnected) {
            // Show banner after 2 seconds of disconnection (avoid flicker)
            timeout = setTimeout(() => {
                setShowBanner(true)
            }, 2000)
        } else {
            // Hide immediately when connected
            setShowBanner(false)
        }

        return () => clearTimeout(timeout)
    }, [isConnected])

    return (
        <AnimatePresence>
            {showBanner && (
                <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className={cn(
                        "overflow-hidden",
                        className
                    )}
                >
                    <div className="flex items-center justify-center gap-2 bg-amber-500/10 border-b border-amber-500/30 py-2 px-4">
                        <WifiOff className="w-4 h-4 text-amber-400 animate-pulse" />
                        <span className="text-sm text-amber-300">
                            Reconnecting...
                        </span>
                        <div className="flex gap-1">
                            <span className="w-1 h-1 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                            <span className="w-1 h-1 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                            <span className="w-1 h-1 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
