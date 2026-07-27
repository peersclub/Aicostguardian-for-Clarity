'use client'

import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence, Variants } from 'framer-motion'
import { cn } from '@/lib/utils'

/**
 * Fade in animation wrapper
 */
export function FadeIn({
    children,
    delay = 0,
    duration = 0.3,
    className
}: {
    children: React.ReactNode
    delay?: number
    duration?: number
    className?: string
}) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay, duration }}
            className={className}
        >
            {children}
        </motion.div>
    )
}

/**
 * Slide up animation (great for list items)
 */
export function SlideUp({
    children,
    delay = 0,
    className
}: {
    children: React.ReactNode
    delay?: number
    className?: string
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ delay, duration: 0.25, ease: "easeOut" }}
            className={className}
        >
            {children}
        </motion.div>
    )
}

/**
 * Scale in animation (great for modals, cards)
 */
export function ScaleIn({
    children,
    delay = 0,
    className
}: {
    children: React.ReactNode
    delay?: number
    className?: string
}) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ delay, duration: 0.2, ease: "easeOut" }}
            className={className}
        >
            {children}
        </motion.div>
    )
}

/**
 * Stagger children animation
 */
export function StaggerChildren({
    children,
    staggerDelay = 0.05,
    className
}: {
    children: React.ReactNode
    staggerDelay?: number
    className?: string
}) {
    const containerVariants: Variants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: staggerDelay
            }
        }
    }

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className={className}
        >
            {children}
        </motion.div>
    )
}

/**
 * Stagger item (use inside StaggerChildren)
 */
export function StaggerItem({
    children,
    className
}: {
    children: React.ReactNode
    className?: string
}) {
    const itemVariants: Variants = {
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0 }
    }

    return (
        <motion.div variants={itemVariants} className={className}>
            {children}
        </motion.div>
    )
}

/**
 * Hover scale effect
 */
export function HoverScale({
    children,
    scale = 1.02,
    className,
    ...props
}: {
    children: React.ReactNode
    scale?: number
    className?: string
} & React.ComponentProps<typeof motion.div>) {
    return (
        <motion.div
            whileHover={{ scale }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className={className}
            {...props}
        >
            {children}
        </motion.div>
    )
}

/**
 * Bounce on click
 */
export function BounceTap({
    children,
    className,
    ...props
}: {
    children: React.ReactNode
    className?: string
} & React.ComponentProps<typeof motion.div>) {
    return (
        <motion.div
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
            className={className}
            {...props}
        >
            {children}
        </motion.div>
    )
}

/**
 * Animated number counter
 */
export function AnimatedNumber({
    value,
    duration = 0.5,
    className
}: {
    value: number
    duration?: number
    className?: string
}) {
    const [display, setDisplay] = useState(0)

    useEffect(() => {
        const startTime = Date.now()
        const startValue = display
        const diff = value - startValue

        const animate = () => {
            const elapsed = Date.now() - startTime
            const progress = Math.min(elapsed / (duration * 1000), 1)

            // Ease out cubic
            const eased = 1 - Math.pow(1 - progress, 3)
            setDisplay(Math.round(startValue + diff * eased))

            if (progress < 1) {
                requestAnimationFrame(animate)
            }
        }

        requestAnimationFrame(animate)
    }, [value, duration])

    return <span className={className}>{display.toLocaleString()}</span>
}

/**
 * Typing indicator dots
 */
export function TypingDots({ className }: { className?: string }) {
    return (
        <div className={cn("flex items-center gap-1", className)}>
            {[0, 1, 2].map((i) => (
                <motion.div
                    key={i}
                    className="w-1.5 h-1.5 bg-gray-400 rounded-full"
                    animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.5, 1, 0.5],
                    }}
                    transition={{
                        duration: 0.6,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: i * 0.15,
                    }}
                />
            ))}
        </div>
    )
}

/**
 * Presence wrapper for conditional animation
 */
export function Presence({
    show,
    children,
    className
}: {
    show: boolean
    children: React.ReactNode
    className?: string
}) {
    return (
        <AnimatePresence mode="wait">
            {show && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className={className}
                >
                    {children}
                </motion.div>
            )}
        </AnimatePresence>
    )
}

/**
 * Shimmer effect overlay
 */
export function ShimmerOverlay({ className }: { className?: string }) {
    return (
        <div className={cn("absolute inset-0 overflow-hidden", className)}>
            <motion.div
                className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/5 to-transparent"
                animate={{ translateX: "200%" }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            />
        </div>
    )
}

/**
 * Pulse indicator for status dots (online, recording, active states)
 */
export function PulseIndicator({
    size = 'md',
    color = 'green',
    className
}: {
    size?: 'sm' | 'md' | 'lg'
    color?: 'green' | 'red' | 'blue' | 'indigo' | 'purple'
    className?: string
}) {
    const sizeClasses = {
        sm: 'w-1.5 h-1.5',
        md: 'w-2 h-2',
        lg: 'w-3 h-3'
    }
    const colorClasses = {
        green: 'bg-green-500',
        red: 'bg-red-500',
        blue: 'bg-blue-500',
        indigo: 'bg-indigo-500',
        purple: 'bg-purple-500'
    }
    return (
        <motion.div
            className={cn(
                "rounded-full",
                sizeClasses[size],
                colorClasses[color],
                className
            )}
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
    )
}

