'use client'

import React, { useState, useEffect } from 'react'
import { WifiIcon, WifiOffIcon, AlertCircle, CheckCircle2, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

interface ConnectionStatusProps {
  isConnected: boolean
  redisEnabled?: boolean
  onlineUsersCount?: number
  className?: string
  showDetails?: boolean
  error?: string | null
}

/**
 * Connection Status Component
 *
 * Displays the real-time collaboration connection status with visual indicators.
 * Shows WebSocket connection state, Redis availability, and feature status.
 *
 * @example
 * ```tsx
 * <ConnectionStatus
 *   isConnected={presenceConnected}
 *   onlineUsersCount={onlineUsers.length}
 *   showDetails={true}
 * />
 * ```
 */
export function ConnectionStatus({
  isConnected,
  redisEnabled = false,
  onlineUsersCount = 0,
  className,
  showDetails = false,
  error,
}: ConnectionStatusProps) {
  const [showTooltip, setShowTooltip] = useState(false)
  const [connectionQuality, setConnectionQuality] = useState<'excellent' | 'good' | 'poor' | 'offline'>('offline')

  // Determine connection quality
  useEffect(() => {
    if (!isConnected) {
      setConnectionQuality('offline')
    } else if (redisEnabled && onlineUsersCount > 0) {
      setConnectionQuality('excellent')
    } else if (isConnected && onlineUsersCount > 0) {
      setConnectionQuality('good')
    } else if (isConnected) {
      setConnectionQuality('poor')
    } else {
      setConnectionQuality('offline')
    }
  }, [isConnected, redisEnabled, onlineUsersCount])

  // Connection status colors
  const statusColors = {
    excellent: 'text-green-400 border-green-400/20 bg-green-400/10',
    good: 'text-blue-400 border-blue-400/20 bg-blue-400/10',
    poor: 'text-yellow-400 border-yellow-400/20 bg-yellow-400/10',
    offline: 'text-red-400 border-red-400/20 bg-red-400/10',
  }

  // Status messages
  const statusMessages = {
    excellent: 'Real-time',
    good: 'Connected (Limited)',
    poor: 'Connected',
    offline: 'Reconnecting...',
  }

  return (
    <Popover open={showTooltip} onOpenChange={setShowTooltip}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            'flex items-center gap-2 px-3 py-1.5 rounded-lg border backdrop-blur-xl transition-all duration-300 hover:opacity-80 h-auto',
            statusColors[connectionQuality]
          )}
        >
          {/* Connection Icon */}
          <div className="relative">
            {isConnected ? (
              <WifiIcon className="w-4 h-4" />
            ) : (
              <WifiOffIcon className="w-4 h-4 animate-pulse" />
            )}

            {/* Status Dot */}
            <div
              className={cn(
                'absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full',
                isConnected ? 'bg-green-400' : 'bg-red-400 animate-pulse'
              )}
            />
          </div>

          {/* Status Text (optional) */}
          {showDetails && (
            <span className="text-xs font-medium">
              {statusMessages[connectionQuality]}
            </span>
          )}

          {/* Online Users Count */}
          {isConnected && onlineUsersCount > 0 && (
            <div className="flex items-center gap-1 ml-2 px-2 py-0.5 rounded-full bg-gray-800/50">
              <Users className="w-3 h-3" />
              <span className="text-xs font-semibold">{onlineUsersCount}</span>
            </div>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="w-72 p-4 bg-gray-900/95 backdrop-blur-xl border-gray-700"
        align="end"
        sideOffset={5}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-white">Connection Status</h3>
          <div
            className={cn(
              'px-2 py-0.5 rounded-full text-xs font-medium',
              statusColors[connectionQuality]
            )}
          >
            {connectionQuality.toUpperCase()}
          </div>
        </div>

        {/* Connection Details */}
        <div className="space-y-2 mb-3">
          <StatusItem
            icon={isConnected ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            label="Realtime"
            value={isConnected ? 'Connected' : 'Disconnected'}
            status={isConnected ? 'success' : 'error'}
          />

          <StatusItem
            icon={redisEnabled ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            label="Redis"
            value={redisEnabled ? 'Connected' : 'In-Memory Mode'}
            status={redisEnabled ? 'success' : 'warning'}
          />

          <StatusItem
            icon={<Users className="w-4 h-4" />}
            label="Online Users"
            value={`${onlineUsersCount} ${onlineUsersCount === 1 ? 'user' : 'users'}`}
            status={onlineUsersCount > 0 ? 'success' : 'muted'}
          />
        </div>

        {/* Connection Info */}
        <div className="mt-3 pt-3 border-t border-gray-700">
          <p className="text-xs text-gray-400">
            {error ? (
              <span className="text-red-400 font-medium">Error: {error}</span>
            ) : isConnected
              ? 'Real-time updates are active. Changes will sync instantly.'
              : 'Attempting to reconnect... Your changes will be queued.'}
          </p>
        </div>
      </PopoverContent>
    </Popover>
  )
}

// Helper component for status items
function StatusItem({
  icon,
  label,
  value,
  status,
}: {
  icon: React.ReactNode
  label: string
  value: string
  status: 'success' | 'warning' | 'error' | 'muted'
}) {
  const statusColors = {
    success: 'text-green-400',
    warning: 'text-yellow-400',
    error: 'text-red-400',
    muted: 'text-gray-500',
  }

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className={statusColors[status]}>{icon}</div>
        <span className="text-xs text-gray-400">{label}</span>
      </div>
      <span className={cn('text-xs font-medium', statusColors[status])}>{value}</span>
    </div>
  )
}

export default ConnectionStatus