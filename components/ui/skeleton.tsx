'use client'

import React from 'react'
import { cn } from '@/lib/utils'

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  animate?: boolean
}

/**
 * Base skeleton component with shimmer animation
 * Enhanced version with shimmer effect for dark themes
 */
function Skeleton({ className, animate = true, ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        "bg-muted rounded",
        animate && "animate-pulse",
        className
      )}
      {...props}
    />
  )
}

/**
 * Message skeleton for loading states in chat
 */
function MessageSkeleton({ isUser = false }: { isUser?: boolean }) {
  return (
    <div className={cn("flex gap-3 mb-6", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <Skeleton className="w-8 h-8 rounded-full flex-shrink-0" />
      )}
      <div className={cn("max-w-[75%]", isUser ? "items-end" : "items-start")}>
        <div className={cn(
          "rounded-2xl p-4 space-y-2",
          isUser
            ? "bg-primary/10 border border-primary/20"
            : "bg-muted border border-border"
        )}>
          <Skeleton className="h-4 w-48 bg-background/50" />
          <Skeleton className="h-4 w-64 bg-background/50" />
          <Skeleton className="h-4 w-32 bg-background/50" />
        </div>
        <div className="flex gap-2 mt-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-12" />
        </div>
      </div>
      {isUser && (
        <Skeleton className="w-8 h-8 rounded-full flex-shrink-0" />
      )}
    </div>
  )
}

/**
 * Thread list skeleton for sidebar loading states
 */
function ThreadListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-2 p-2">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-2 rounded-lg">
          <Skeleton className="w-8 h-8 rounded-lg flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <Skeleton className="h-4 w-32 mb-1.5" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="h-3 w-8" />
        </div>
      ))}
    </div>
  )
}

/**
 * Card skeleton for dashboard or stats
 */
function CardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-xl border border-border bg-card p-4", className)}>
      <div className="flex items-center justify-between mb-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-5 w-5 rounded" />
      </div>
      <Skeleton className="h-8 w-20 mb-2" />
      <Skeleton className="h-3 w-32" />
    </div>
  )
}

/**
 * Input skeleton
 */
function InputSkeleton() {
  return (
    <div className="flex items-center gap-2 p-3 rounded-xl border border-input bg-background">
      <Skeleton className="w-8 h-8 rounded-lg" />
      <Skeleton className="h-5 flex-1" />
      <Skeleton className="w-10 h-8 rounded-lg" />
    </div>
  )
}

/**
 * Avatar skeleton
 */
function AvatarSkeleton({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  }
  return <Skeleton className={cn("rounded-full", sizeClasses[size])} />
}

/**
 * Button skeleton
 */
function ButtonSkeleton({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'h-7 w-16',
    md: 'h-9 w-24',
    lg: 'h-11 w-32'
  }
  return <Skeleton className={cn("rounded-lg", sizeClasses[size])} />
}

/**
 * Pulse animation wrapper for any content
 */
function PulseWrapper({ children, className }: { children: React.ReactNode, className?: string }) {
  return (
    <div className={cn("animate-pulse", className)}>
      {children}
    </div>
  )
}

export {
  Skeleton,
  MessageSkeleton,
  ThreadListSkeleton,
  CardSkeleton,
  InputSkeleton,
  AvatarSkeleton,
  ButtonSkeleton,
  PulseWrapper
}
