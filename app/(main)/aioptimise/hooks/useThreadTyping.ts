'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { Socket } from 'socket.io-client'
import { initializeSocket } from '@/lib/socket-client-vercel'

interface TypingUser {
  userId: string
  userName: string
  isTyping: boolean
}

interface UseThreadTypingOptions {
  threadId: string
  debounceMs?: number
}

/**
 * Hook for real-time typing indicators in a thread
 *
 * Features:
 * - Shows who's currently typing
 * - Debounced typing events (prevents spam)
 * - Auto-stops typing after 5 seconds
 * - Handles multiple concurrent typers
 *
 * @example
 * ```tsx
 * const { typingUsers, startTyping, stopTyping } = useThreadTyping({
 *   threadId: 'thread-123',
 *   debounceMs: 300
 * })
 *
 * const handleKeyPress = () => {
 *   startTyping()
 * }
 *
 * return (
 *   <div>
 *     <textarea onKeyDown={handleKeyPress} />
 *     {typingUsers.length > 0 && (
 *       <p>{typingUsers.map(u => u.userName).join(', ')} is typing...</p>
 *     )}
 *   </div>
 * )
 * ```
 */
export function useThreadTyping({
  threadId,
  debounceMs = 300,
}: UseThreadTypingOptions) {
  const { data: session } = useSession()
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const socketRef = useRef<Socket | null>(null)
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const isTypingRef = useRef(false)

  // Connect to WebSocket
  useEffect(() => {
    if (!session) return

    const socket = initializeSocket()
    
    // Return early if no socket available (production)
    // Socket.IO module already logs this once, so we don't need to log again
    if (!socket) {
      return
    }

    socket.on('connect', () => {
      console.log('[Typing] WebSocket connected')
      setIsConnected(true)
    })

    socket.on('disconnect', () => {
      console.log('[Typing] WebSocket disconnected')
      setIsConnected(false)
    })

    // Typing events
    socket.on('typing:update', (data: {
      threadId: string
      userId: string
      userName: string
      isTyping: boolean
    }) => {
      if (data.threadId !== threadId) return

      console.log('[Typing] Update:', data.userName, data.isTyping)

      setTypingUsers(prev => {
        // Filter out current user
        const currentUserId = (session.user as any)?.id
        if (data.userId === currentUserId) {
          return prev
        }

        if (data.isTyping) {
          // Add or update user
          const exists = prev.find(u => u.userId === data.userId)
          if (exists) {
            return prev.map(u =>
              u.userId === data.userId ? { ...u, isTyping: true } : u
            )
          }
          return [...prev, {
            userId: data.userId,
            userName: data.userName,
            isTyping: true,
          }]
        } else {
          // Remove user
          return prev.filter(u => u.userId !== data.userId)
        }
      })
    })

    socketRef.current = socket

    return () => {
      socket.disconnect()
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current)
      }
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current)
      }
    }
  }, [session, threadId])

  const startTyping = useCallback(() => {
    const socket = socketRef.current
    if (!socket || !socket.connected) return

    // Debounce: Don't spam the server with typing events
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current)
    }

    debounceTimeoutRef.current = setTimeout(() => {
      if (!isTypingRef.current) {
        console.log('[Typing] Start typing')
        socket.emit('typing:start', { threadId })
        isTypingRef.current = true
      }

      // Auto-stop typing after 5 seconds
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current)
      }

      typingTimeoutRef.current = setTimeout(() => {
        stopTyping()
      }, 5000)
    }, debounceMs)
  }, [threadId, debounceMs])

  const stopTyping = useCallback(() => {
    const socket = socketRef.current
    if (!socket || !socket.connected) return

    if (isTypingRef.current) {
      console.log('[Typing] Stop typing')
      socket.emit('typing:stop', { threadId })
      isTypingRef.current = false
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
      typingTimeoutRef.current = null
    }
  }, [threadId])

  // Get formatted typing text
  const typingText = useCallback(() => {
    if (typingUsers.length === 0) return null

    const names = typingUsers.map(u => u.userName)

    if (names.length === 1) {
      return `${names[0]} is typing...`
    } else if (names.length === 2) {
      return `${names[0]} and ${names[1]} are typing...`
    } else {
      return `${names[0]} and ${names.length - 1} others are typing...`
    }
  }, [typingUsers])

  return {
    isConnected,
    typingUsers,
    typingText: typingText(),
    startTyping,
    stopTyping,
  }
}
