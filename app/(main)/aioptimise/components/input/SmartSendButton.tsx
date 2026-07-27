'use client'

import { forwardRef, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Loader2, StopCircle, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type SendButtonState =
  | 'idle'        // Ready to send
  | 'disabled'    // Empty input or validation failed
  | 'sending'     // Sending request
  | 'streaming'   // Receiving response
  | 'regenerate'  // Can regenerate last response

interface SmartSendButtonProps {
  state: SendButtonState
  onClick: () => void
  onStop?: () => void
  disabled?: boolean
  className?: string
}

const iconVariants = {
  initial: { scale: 0.8, opacity: 0, rotate: -180 },
  animate: { scale: 1, opacity: 1, rotate: 0 },
  exit: { scale: 0.8, opacity: 0, rotate: 180 },
}

// Tooltip text helper
const getTooltipText = (state: SendButtonState) => {
  switch (state) {
    case 'idle': return 'Send message (Enter)'
    case 'disabled': return 'Type a message first'
    case 'sending': return 'Sending...'
    case 'streaming': return 'Stop generating (Ctrl+C)'
    case 'regenerate': return 'Regenerate response'
    default: return ''
  }
}

export const SmartSendButton = ({
  state,
  onClick,
  onStop,
  disabled = false,
  className
}: SmartSendButtonProps) => {
  const isDisabled = disabled || state === 'disabled'
  const isStreaming = state === 'streaming'

  const handleClick = useCallback(() => {
    if (isStreaming && onStop) {
      onStop()
    } else {
      onClick()
    }
  }, [isStreaming, onStop, onClick])

  // Button styling based on state
  const getButtonClass = () => {
    if (isDisabled) return "bg-gray-600 cursor-not-allowed"
    if (isStreaming) return "bg-red-600 hover:bg-red-700"
    if (state === 'regenerate') return "bg-purple-600 hover:bg-purple-700"
    return "bg-indigo-600 hover:bg-indigo-700"
  }

  return (
    <Button
      type="submit"
      size="icon"
      disabled={isDisabled}
      onClick={handleClick}
      title={getTooltipText(state)}
      className={cn(
        "relative h-10 w-10 rounded-full transition-all duration-200",
        getButtonClass(),
        className
      )}
      data-testid="send-button"
      data-state={state}
    >
      <AnimatePresence mode="wait" initial={false}>
        {/* Idle State - Send Icon */}
        {state === 'idle' && (
          <motion.div
            key="send"
            variants={iconVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.2 }}
          >
            <Send className="w-5 h-5" />
          </motion.div>
        )}

        {/* Disabled State - Faded Send Icon */}
        {state === 'disabled' && (
          <motion.div
            key="disabled"
            variants={iconVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.2 }}
          >
            <Send className="w-5 h-5 opacity-50" />
          </motion.div>
        )}

        {/* Sending State - Spinner */}
        {state === 'sending' && (
          <motion.div
            key="sending"
            variants={iconVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.2 }}
          >
            <Loader2 className="w-5 h-5 animate-spin" />
          </motion.div>
        )}

        {/* Streaming State - Stop Icon with Pulse */}
        {state === 'streaming' && (
          <motion.div
            key="streaming"
            variants={iconVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.2 }}
          >
            <StopCircle className="w-5 h-5" />
            {/* Pulse effect */}
            <motion.div
              className="absolute inset-0 rounded-full bg-red-500"
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.3, 0, 0.3],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
          </motion.div>
        )}

        {/* Regenerate State - Refresh Icon */}
        {state === 'regenerate' && (
          <motion.div
            key="regenerate"
            variants={iconVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.2 }}
          >
            <RefreshCw className="w-5 h-5" />
          </motion.div>
        )}
      </AnimatePresence>
    </Button>
  )
}
