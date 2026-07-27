'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface TypingIndicatorProps {
  className?: string
  label?: string
  users?: Array<{ userId?: string; userName: string }>
}

export const TypingIndicator = ({ className, label, users = [] }: TypingIndicatorProps) => {
  // Get the display name - either from label or from users array
  const displayName = label || (users.length > 0
    ? `${users.map(u => u.userName).join(', ')} ${users.length === 1 ? 'is' : 'are'} typing...`
    : 'Someone is typing...')

  // Get first letter for avatar
  const avatarLetter = users.length > 0
    ? users[0].userName.charAt(0).toUpperCase()
    : displayName.charAt(0).toUpperCase()

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "flex items-center gap-3 py-2 px-3 bg-gray-800/50 backdrop-blur-sm rounded-lg border border-gray-700/50",
        className
      )}
    >
      {/* User Avatar */}
      <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-medium shrink-0">
        {avatarLetter}
      </div>

      {/* Bouncing dots animation */}
      <div className="flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 bg-blue-400 rounded-full"
            animate={{
              y: [0, -6, 0],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 0.7,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.12,
            }}
          />
        ))}
      </div>

      {/* User name and status */}
      <span className="text-sm text-gray-300 font-medium">
        {displayName}
      </span>
    </motion.div>
  )
}

// Alternative compact version for inline use
export const TypingDots = ({ className }: { className?: string }) => {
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
            delay: i * 0.2,
          }}
        />
      ))}
    </div>
  )
}
