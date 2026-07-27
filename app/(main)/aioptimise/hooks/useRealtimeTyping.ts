// Smart typing hook that uses Pusher in production and Socket.IO in development
'use client'

import { useCallback, useEffect, useState, useMemo } from 'react'
import { useThreadSocket } from '@/hooks/useSocket'
import { usePusherTyping } from './usePusherTyping'

interface UseRealtimeTypingOptions {
  threadId: string | null
  debounceMs?: number
}

/**
 * Unified typing indicators hook that switches between:
 * - Socket.IO in development
 * - Pusher in production/Vercel
 */
export function useRealtimeTyping({
  threadId,
  debounceMs = 300,
}: UseRealtimeTypingOptions) {
  // Determine which implementation to use (memoized)
  const usePusher = useMemo(() => {
    if (typeof window === 'undefined') return false;

    const isPusherConfigured = !!process.env.NEXT_PUBLIC_PUSHER_KEY;
    const isVercelProduction =
      process.env.NODE_ENV === 'production' ||
      process.env.NEXT_PUBLIC_VERCEL_ENV === 'production' ||
      window.location.hostname.includes('.vercel.app') ||
      window.location.hostname.includes('aicostguardian.com');

    return isPusherConfigured || isVercelProduction;
  }, []);

  // Always call both hooks (React Rules of Hooks)
  // But pass null as threadId to the one we're NOT using to prevent it from connecting
  const socketHook = useThreadSocket({
    threadId: usePusher ? null : threadId,
    onTypingUpdate: undefined,
  })

  const pusherHook = usePusherTyping({
    threadId: usePusher ? (threadId || '') : '',
    debounceMs,
  })

  // Return appropriate implementation
  // The infinite loop was caused by inline array creation in JSX, not this!
  if (usePusher) {
    return {
      isConnected: pusherHook.isConnected,
      typingUsers: pusherHook.typingUsers,
      typingText: pusherHook.typingText,
      startTyping: pusherHook.startTyping,
      stopTyping: pusherHook.stopTyping,
      implementation: 'pusher' as const,
    }
  }

  return {
    isConnected: socketHook.isConnected,
    typingUsers: socketHook.typingUsers.map(user => ({
      userId: user.userId,
      userName: user.userName,
      isTyping: user.isTyping,
    })),
    typingText: getSocketTypingText(socketHook.typingUsers),
    startTyping: socketHook.startTyping,
    stopTyping: socketHook.stopTyping,
    implementation: 'socket.io' as const,
  }
}

// Helper function to format typing text for Socket.IO
function getSocketTypingText(typingUsers: any[]): string | null {
  if (!typingUsers || typingUsers.length === 0) return null

  const names = typingUsers.map(u => u.userName)

  if (names.length === 1) {
    return `${names[0]} is typing...`
  } else if (names.length === 2) {
    return `${names[0]} and ${names[1]} are typing...`
  } else {
    return `${names[0]} and ${names.length - 1} others are typing...`
  }
}