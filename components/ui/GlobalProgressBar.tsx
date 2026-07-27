'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'

interface GlobalProgressBarProps {
    isLoading: boolean
}

export function GlobalProgressBar({ isLoading }: GlobalProgressBarProps) {
    const [progress, setProgress] = useState(0)

    useEffect(() => {
        if (isLoading) {
            setProgress(0)

            // Simulate progress with realistic timing
            const intervals = [
                { delay: 100, value: 20 },
                { delay: 300, value: 40 },
                { delay: 500, value: 60 },
                { delay: 800, value: 75 },
                { delay: 1200, value: 85 },
                { delay: 1500, value: 92 },
            ]

            const timeouts = intervals.map(({ delay, value }) =>
                setTimeout(() => setProgress(value), delay)
            )

            return () => {
                timeouts.forEach(clearTimeout)
            }
        } else {
            // Complete the progress bar
            setProgress(100)

            // Reset after animation completes
            const resetTimeout = setTimeout(() => setProgress(0), 500)
            return () => clearTimeout(resetTimeout)
        }
    }, [isLoading])

    return (
        <AnimatePresence>
            {(isLoading || progress === 100) && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed top-0 left-0 right-0 z-50 h-1"
                >
                    <motion.div
                        className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
                        initial={{ width: '0%' }}
                        animate={{ width: `${progress}%` }}
                        transition={{
                            duration: 0.3,
                            ease: 'easeOut',
                        }}
                        style={{
                            boxShadow: '0 0 10px rgba(99, 102, 241, 0.5)',
                        }}
                    />
                </motion.div>
            )}
        </AnimatePresence>
    )
}
