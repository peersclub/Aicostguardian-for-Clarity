'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Hash,
  Users,
  Lock,
  Globe,
  Plus,
  X,
  Search,
  Settings,
  MessageSquare,
  Archive,
  Star,
  UserPlus,
  Shield,
  Crown,
  Eye,
  EyeOff
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'

interface Channel {
  id: string
  name: string
  description?: string
  isPrivate: boolean
  memberCount: number
  messageCount: number
  createdBy: string
  createdAt: string
  lastActivity?: string
  topic?: string
  isArchived: boolean
  isStarred: boolean
  members: ChannelMember[]
  settings: ChannelSettings
}

interface ChannelMember {
  id: string
  name: string
  email: string
  avatar?: string
  role: 'owner' | 'admin' | 'member'
  joinedAt: string
  isOnline: boolean
}

interface ChannelSettings {
  allowGuestInvites: boolean
  requireApprovalToJoin: boolean
  allowThreads: boolean
  retentionDays?: number
}

interface ChannelManagerProps {
  isOpen: boolean
  onClose: () => void
  onCreateChannel: (channelData: Partial<Channel>) => Promise<void>
  onJoinChannel: (channelId: string) => Promise<void>
  currentUser: {
    id: string
    name: string
    email: string
    image?: string
  }
  channels: Channel[]
  allChannels: Channel[]
}

export function ChannelManager({
  isOpen,
  onClose,
  onCreateChannel,
  onJoinChannel,
  currentUser,
  channels,
  allChannels
}: ChannelManagerProps) {
  const [view, setView] = useState<'browse' | 'create' | 'manage'>('browse')
  const [searchQuery, setSearchQuery] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [topic, setTopic] = useState('')
  const [isPrivate, setIsPrivate] = useState(false)
  const [allowGuestInvites, setAllowGuestInvites] = useState(true)
  const [requireApproval, setRequireApproval] = useState(false)
  const [allowThreads, setAllowThreads] = useState(true)
  const [isCreating, setIsCreating] = useState(false)

  // Filter channels based on search
  const filteredChannels = allChannels.filter(channel =>
    channel.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    channel.description?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const myChannels = channels.filter(channel => !channel.isArchived)
  const publicChannels = filteredChannels.filter(channel =>
    !channel.isPrivate && !channels.find(c => c.id === channel.id)
  )

  const handleCreateChannel = async () => {
    if (!name.trim()) return

    setIsCreating(true)
    try {
      await onCreateChannel({
        name: name.trim().toLowerCase().replace(/\s+/g, '-'),
        description: description.trim() || undefined,
        topic: topic.trim() || undefined,
        isPrivate,
        createdBy: currentUser.id,
        isArchived: false,
        isStarred: false,
        memberCount: 1,
        messageCount: 0,
        members: [
          {
            id: currentUser.id,
            name: currentUser.name,
            email: currentUser.email,
            avatar: currentUser.image,
            role: 'owner',
            joinedAt: new Date().toISOString(),
            isOnline: true
          }
        ],
        settings: {
          allowGuestInvites,
          requireApprovalToJoin: requireApproval,
          allowThreads
        }
      })

      // Reset form
      setName('')
      setDescription('')
      setTopic('')
      setIsPrivate(false)
      setAllowGuestInvites(true)
      setRequireApproval(false)
      setAllowThreads(true)
      setView('browse')
    } catch (error) {
      console.error('Failed to create channel:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const handleJoinChannel = async (channelId: string) => {
    try {
      await onJoinChannel(channelId)
    } catch (error) {
      console.error('Failed to join channel:', error)
    }
  }

  const ChannelItem = ({ channel, showJoinButton = false }: { channel: Channel; showJoinButton?: boolean }) => (
    <div className="bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            {channel.isPrivate ? (
              <Lock className="w-5 h-5 text-amber-400" />
            ) : (
              <Hash className="w-5 h-5 text-blue-400" />
            )}
            {channel.isStarred && (
              <Star className="absolute -top-1 -right-1 w-3 h-3 text-yellow-400 fill-current" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-medium text-white truncate">#{channel.name}</h3>
              {channel.isPrivate && (
                <Badge variant="secondary" className="bg-amber-500/20 text-amber-400 text-xs">
                  Private
                </Badge>
              )}
            </div>
            <p className="text-xs text-gray-400 truncate">
              {channel.description || 'No description'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-right">
            <p className="text-xs text-gray-400">
              {channel.memberCount} member{channel.memberCount !== 1 ? 's' : ''}
            </p>
            <p className="text-xs text-gray-500">
              {channel.messageCount} message{channel.messageCount !== 1 ? 's' : ''}
            </p>
          </div>
          {showJoinButton && (
            <Button
              size="sm"
              onClick={() => handleJoinChannel(channel.id)}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
            >
              Join
            </Button>
          )}
        </div>
      </div>

      {channel.topic && (
        <div className="mb-3">
          <p className="text-sm text-indigo-400 italic">📌 {channel.topic}</p>
        </div>
      )}

      {/* Members preview */}
      <div className="flex items-center gap-2">
        <div className="flex -space-x-1">
          {channel.members.slice(0, 5).map((member) => (
            <Avatar key={member.id} className="w-6 h-6 border-2 border-gray-700">
              <AvatarImage src={member.avatar} />
              <AvatarFallback className="text-xs">
                {member.name?.[0] || member.email?.[0]}
              </AvatarFallback>
            </Avatar>
          ))}
          {channel.members.length > 5 && (
            <div className="w-6 h-6 bg-gray-700 rounded-full border-2 border-gray-700 flex items-center justify-center">
              <span className="text-xs text-gray-300">+{channel.members.length - 5}</span>
            </div>
          )}
        </div>
        {channel.lastActivity && (
          <span className="text-xs text-gray-500 ml-2">
            Last activity {formatDistanceToNow(new Date(channel.lastActivity), { addSuffix: true })}
          </span>
        )}
      </div>
    </div>
  )

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border-gray-700 text-white max-w-3xl max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Hash className="w-5 h-5 text-blue-400" />
            Channels
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Browse and manage channels for organized team conversations
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 flex-1 overflow-hidden">
          {/* View Navigation */}
          <div className="flex gap-2 bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700 p-1">
            <Button
              variant={view === 'browse' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setView('browse')}
              className={cn(
                "flex-1 text-sm",
                view === 'browse'
                  ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg"
                  : "text-gray-400 hover:text-white hover:bg-gray-700/50"
              )}
            >
              <Search className="w-4 h-4 mr-2" />
              Browse
            </Button>
            <Button
              variant={view === 'create' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setView('create')}
              className={cn(
                "flex-1 text-sm",
                view === 'create'
                  ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg"
                  : "text-gray-400 hover:text-white hover:bg-gray-700/50"
              )}
            >
              <Plus className="w-4 h-4 mr-2" />
              Create
            </Button>
          </div>

          {/* Content based on view */}
          <div className="flex-1 overflow-y-auto">
            <AnimatePresence mode="wait">
              {view === 'browse' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-4"
                >
                  {/* Search */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search channels..."
                      className="pl-9 bg-gray-800/50 border-gray-600 text-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20"
                    />
                  </div>

                  {/* My Channels */}
                  <div>
                    <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                      <Hash className="w-4 h-4" />
                      My Channels ({myChannels.length})
                    </h3>
                    <div className="space-y-3">
                      {myChannels.map((channel) => (
                        <ChannelItem key={channel.id} channel={channel} />
                      ))}
                      {myChannels.length === 0 && (
                        <div className="text-center py-6">
                          <Hash className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                          <p className="text-gray-400 mb-4">You haven't joined any channels yet</p>
                          <Button
                            onClick={() => setView('create')}
                            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Create your first channel
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Public Channels */}
                  {publicChannels.length > 0 && (
                    <div>
                      <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                        <Globe className="w-4 h-4" />
                        Public Channels ({publicChannels.length})
                      </h3>
                      <div className="space-y-3">
                        {publicChannels.map((channel) => (
                          <ChannelItem key={channel.id} channel={channel} showJoinButton />
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {view === 'create' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-white">Channel Name</label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="general, engineering, marketing..."
                      className="bg-gray-800/50 border-gray-600 text-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20"
                    />
                    <p className="text-xs text-gray-500">
                      Names must be lowercase, without spaces or periods, and can't be changed later.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-white">Description (optional)</label>
                    <Textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="What's this channel about?"
                      className="bg-gray-800/50 border-gray-600 text-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20"
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-white">Topic (optional)</label>
                    <Input
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="Channel topic or current focus..."
                      className="bg-gray-800/50 border-gray-600 text-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20"
                    />
                  </div>

                  {/* Channel Settings */}
                  <div className="space-y-4 pt-2">
                    <h4 className="text-sm font-medium text-white">Channel Settings</h4>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-white">Make private</p>
                        <p className="text-xs text-gray-400">Only invited members can see and join</p>
                      </div>
                      <Switch
                        checked={isPrivate}
                        onCheckedChange={setIsPrivate}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-white">Allow guest invites</p>
                        <p className="text-xs text-gray-400">Members can invite external users</p>
                      </div>
                      <Switch
                        checked={allowGuestInvites}
                        onCheckedChange={setAllowGuestInvites}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-white">Require approval to join</p>
                        <p className="text-xs text-gray-400">Admin approval required for new members</p>
                      </div>
                      <Switch
                        checked={requireApproval}
                        onCheckedChange={setRequireApproval}
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      onClick={handleCreateChannel}
                      disabled={!name.trim() || isCreating}
                      className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white"
                    >
                      <Hash className="w-4 h-4 mr-2" />
                      {isCreating ? 'Creating...' : 'Create Channel'}
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => setView('browse')}
                      className="bg-gray-800/50 hover:bg-gray-700/50 border border-gray-600 text-gray-300 hover:text-white"
                    >
                      Cancel
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}