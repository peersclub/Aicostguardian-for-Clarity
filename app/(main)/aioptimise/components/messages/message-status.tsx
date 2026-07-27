'use client'

import React from 'react'
import { Check, CheckCheck, Clock, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface MessageStatusProps {
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'error'
  deliveredCount?: number
  readCount?: number
  totalRecipients?: number
  className?: string
}

/**
 * WhatsApp-style message status indicator
 * - Clock: Sending
 * - Single check: Sent to server
 * - Double check (gray): Delivered to all recipients
 * - Double check (blue): Read by all/some recipients
 */
export function MessageStatus({
  status,
  deliveredCount = 0,
  readCount = 0,
  totalRecipients = 0,
  className,
}: MessageStatusProps) {
  const getStatusIcon = () => {
    switch (status) {
      case 'sending':
        return <Clock className="w-4 h-4 text-gray-400" />

      case 'sent':
        return <Check className="w-4 h-4 text-gray-400" />

      case 'delivered':
        return <CheckCheck className="w-4 h-4 text-gray-400" />

      case 'read':
        return <CheckCheck className="w-4 h-4 text-blue-500" />

      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />

      default:
        return null
    }
  }

  const getTooltipText = () => {
    switch (status) {
      case 'sending':
        return 'Sending message...'

      case 'sent':
        return 'Message sent to server'

      case 'delivered':
        if (totalRecipients > 0) {
          return `Delivered to ${deliveredCount}/${totalRecipients} recipients`
        }
        return 'Message delivered'

      case 'read':
        if (totalRecipients > 0) {
          if (readCount === totalRecipients) {
            return 'Read by all recipients'
          } else if (readCount > 0) {
            return `Read by ${readCount}/${totalRecipients} recipients`
          }
        }
        return 'Message read'

      case 'error':
        return 'Failed to send message'

      default:
        return ''
    }
  }

  return (
    <div
      className={cn('inline-flex items-center cursor-default', className)}
      title={getTooltipText()}
    >
      {getStatusIcon()}
    </div>
  )
}

export default MessageStatus