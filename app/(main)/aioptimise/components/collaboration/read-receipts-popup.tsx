'use client'

import React from 'react'
import { formatDistanceToNow } from 'date-fns'
import { Check, CheckCheck, Clock, Eye, EyeOff } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'

interface Receipt {
  userId: string
  userName: string
  userEmail: string
  userImage?: string
  deliveredAt?: Date | string
  readAt?: Date | string
}

interface ReadReceiptsPopupProps {
  isOpen: boolean
  onClose: () => void
  messageId: string
  receipts: Receipt[]
  sentAt: Date | string
  senderName?: string
}

export function ReadReceiptsPopup({
  isOpen,
  onClose,
  messageId,
  receipts,
  sentAt,
  senderName = 'You',
}: ReadReceiptsPopupProps) {
  const readReceipts = receipts.filter(r => r.readAt)
  const deliveredReceipts = receipts.filter(r => r.deliveredAt && !r.readAt)
  const pendingReceipts = receipts.filter(r => !r.deliveredAt)

  const formatTime = (date: Date | string | undefined) => {
    if (!date) return 'Pending'
    const dateObj = typeof date === 'string' ? new Date(date) : date
    return formatDistanceToNow(dateObj, { addSuffix: true })
  }

  const formatExactTime = (date: Date | string | undefined) => {
    if (!date) return ''
    const dateObj = typeof date === 'string' ? new Date(date) : date
    return dateObj.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  }

  const ReceiptItem = ({ receipt, type }: { receipt: Receipt; type: 'read' | 'delivered' | 'pending' }) => {
    const time = type === 'read' ? receipt.readAt : receipt.deliveredAt
    const icon = type === 'read' ? (
      <CheckCheck className="w-4 h-4 text-blue-500" />
    ) : type === 'delivered' ? (
      <Check className="w-4 h-4 text-gray-400" />
    ) : (
      <Clock className="w-4 h-4 text-gray-500" />
    )

    return (
      <div className="flex items-center justify-between p-3 hover:bg-gray-800/50 rounded-lg transition-colors">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 border border-gray-700">
            <AvatarImage src={receipt.userImage} />
            <AvatarFallback className="bg-gray-800 text-white">
              {receipt.userName[0]?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {receipt.userName}
            </p>
            <p className="text-xs text-gray-400 truncate">{receipt.userEmail}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {icon}
          <div className="text-right">
            <p className="text-xs text-gray-400">{formatTime(time)}</p>
            {time && (
              <p className="text-[10px] text-gray-500">{formatExactTime(time)}</p>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={() => onClose()}>
      <DialogContent className="sm:max-w-[500px] bg-gray-900/95 backdrop-blur-xl border-gray-700">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Message Info
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Message sent info */}
          <div className="p-3 bg-gray-800/50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Sent by {senderName}</span>
              <span className="text-xs text-gray-500">
                {formatDistanceToNow(typeof sentAt === 'string' ? new Date(sentAt) : sentAt, { addSuffix: true })}
              </span>
            </div>
          </div>

          {/* Tabs for different receipt statuses */}
          <Tabs defaultValue="read" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-gray-800/50">
              <TabsTrigger value="read" className="data-[state=active]:bg-gray-700">
                <Eye className="w-4 h-4 mr-2" />
                Read ({readReceipts.length})
              </TabsTrigger>
              <TabsTrigger value="delivered" className="data-[state=active]:bg-gray-700">
                <Check className="w-4 h-4 mr-2" />
                Delivered ({deliveredReceipts.length})
              </TabsTrigger>
              <TabsTrigger value="pending" className="data-[state=active]:bg-gray-700">
                <Clock className="w-4 h-4 mr-2" />
                Pending ({pendingReceipts.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="read" className="mt-4 space-y-2 max-h-[300px] overflow-y-auto">
              {readReceipts.length > 0 ? (
                readReceipts.map((receipt) => (
                  <ReceiptItem key={receipt.userId} receipt={receipt} type="read" />
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <EyeOff className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No one has read this message yet</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="delivered" className="mt-4 space-y-2 max-h-[300px] overflow-y-auto">
              {deliveredReceipts.length > 0 ? (
                deliveredReceipts.map((receipt) => (
                  <ReceiptItem key={receipt.userId} receipt={receipt} type="delivered" />
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Check className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No pending deliveries</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="pending" className="mt-4 space-y-2 max-h-[300px] overflow-y-auto">
              {pendingReceipts.length > 0 ? (
                pendingReceipts.map((receipt) => (
                  <ReceiptItem key={receipt.userId} receipt={receipt} type="pending" />
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <CheckCheck className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Message delivered to all recipients</p>
                </div>
              )}
            </TabsContent>
          </Tabs>

          {/* Summary stats */}
          <div className="flex justify-around p-3 bg-gray-800/30 rounded-lg">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-500">{readReceipts.length}</p>
              <p className="text-xs text-gray-400">Read</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-400">{deliveredReceipts.length}</p>
              <p className="text-xs text-gray-400">Delivered</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-500">{pendingReceipts.length}</p>
              <p className="text-xs text-gray-400">Pending</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ReadReceiptsPopup