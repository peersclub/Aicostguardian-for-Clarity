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
import {
  Headphones,
  Users,
  Calendar,
  Clock,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Share2,
  Settings,
  Plus,
  X,
  Play,
  Pause,
  Square
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'

interface Huddle {
  id: string
  title: string
  description?: string
  isActive: boolean
  startedAt?: string
  endedAt?: string
  participants: HuddleParticipant[]
  createdBy: string
  createdAt: string
  isRecording: boolean
  isLive: boolean
}

interface HuddleParticipant {
  id: string
  name: string
  email: string
  avatar?: string
  isOnline: boolean
  isMuted: boolean
  isVideoOn: boolean
  joinedAt: string
  role: 'host' | 'participant'
}

interface HuddleManagerProps {
  isOpen: boolean
  onClose: () => void
  onCreateHuddle: (huddleData: Partial<Huddle>) => Promise<void>
  onJoinHuddle: (huddleId: string) => Promise<void>
  currentUser: {
    id: string
    name: string
    email: string
    image?: string
  }
  activeHuddles: Huddle[]
}

export function HuddleManager({
  isOpen,
  onClose,
  onCreateHuddle,
  onJoinHuddle,
  currentUser,
  activeHuddles
}: HuddleManagerProps) {
  const [view, setView] = useState<'list' | 'create' | 'join'>('list')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [inviteEmails, setInviteEmails] = useState<string[]>([])
  const [emailInput, setEmailInput] = useState('')
  const [isCreating, setIsCreating] = useState(false)

  const handleCreateHuddle = async () => {
    if (!title.trim()) return

    setIsCreating(true)
    try {
      await onCreateHuddle({
        title: title.trim(),
        description: description.trim() || undefined,
        participants: [
          {
            id: currentUser.id,
            name: currentUser.name,
            email: currentUser.email,
            avatar: currentUser.image,
            isOnline: true,
            isMuted: false,
            isVideoOn: true,
            joinedAt: new Date().toISOString(),
            role: 'host'
          }
        ],
        createdBy: currentUser.id,
        isActive: true,
        isRecording: false,
        isLive: true
      })

      // Reset form
      setTitle('')
      setDescription('')
      setInviteEmails([])
      setView('list')
    } catch (error) {
      console.error('Failed to create huddle:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const addInviteEmail = () => {
    if (emailInput.trim() && !inviteEmails.includes(emailInput.trim())) {
      setInviteEmails([...inviteEmails, emailInput.trim()])
      setEmailInput('')
    }
  }

  const removeInviteEmail = (email: string) => {
    setInviteEmails(inviteEmails.filter(e => e !== email))
  }

  const handleJoinHuddle = async (huddleId: string) => {
    try {
      await onJoinHuddle(huddleId)
      onClose()
    } catch (error) {
      console.error('Failed to join huddle:', error)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border-gray-700 text-white max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Headphones className="w-5 h-5 text-green-400" />
            Huddles
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Start or join a quick team huddle for real-time collaboration
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* View Navigation */}
          <div className="flex gap-2 bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700 p-1">
            <Button
              variant={view === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setView('list')}
              className={cn(
                "flex-1 text-sm",
                view === 'list'
                  ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg"
                  : "text-gray-400 hover:text-white hover:bg-gray-700/50"
              )}
            >
              <Users className="w-4 h-4 mr-2" />
              Active Huddles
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
              Start Huddle
            </Button>
          </div>

          {/* Content based on view */}
          <AnimatePresence mode="wait">
            {view === 'list' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-3"
              >
                {activeHuddles.length > 0 ? (
                  activeHuddles.map((huddle) => (
                    <div
                      key={huddle.id}
                      className="bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700 p-4"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <Headphones className="w-5 h-5 text-green-400" />
                            {huddle.isLive && (
                              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                            )}
                          </div>
                          <div>
                            <h3 className="font-medium text-white">{huddle.title}</h3>
                            <p className="text-xs text-gray-400">
                              Started {huddle.startedAt && formatDistanceToNow(new Date(huddle.startedAt), { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="bg-green-500/20 text-green-400">
                            <Play className="w-3 h-3 mr-1" />
                            Live
                          </Badge>
                          <Button
                            size="sm"
                            onClick={() => handleJoinHuddle(huddle.id)}
                            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                          >
                            Join
                          </Button>
                        </div>
                      </div>

                      {/* Participants */}
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400">
                          {huddle.participants.length} participant{huddle.participants.length !== 1 ? 's' : ''}:
                        </span>
                        <div className="flex -space-x-1">
                          {huddle.participants.slice(0, 5).map((participant) => (
                            <Avatar key={participant.id} className="w-6 h-6 border-2 border-gray-700">
                              <AvatarImage src={participant.avatar} />
                              <AvatarFallback className="text-xs">
                                {participant.name?.[0] || participant.email?.[0]}
                              </AvatarFallback>
                            </Avatar>
                          ))}
                          {huddle.participants.length > 5 && (
                            <div className="w-6 h-6 bg-gray-700 rounded-full border-2 border-gray-700 flex items-center justify-center">
                              <span className="text-xs text-gray-300">+{huddle.participants.length - 5}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <Headphones className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400 mb-4">No active huddles</p>
                    <Button
                      onClick={() => setView('create')}
                      className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Start your first huddle
                    </Button>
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
                  <label className="text-sm font-medium text-white">Huddle Title</label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Quick sync, brainstorm session..."
                    className="bg-gray-800/50 border-gray-600 text-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-white">Description (optional)</label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief overview of what you'll discuss..."
                    className="bg-gray-800/50 border-gray-600 text-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20"
                    rows={3}
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={handleCreateHuddle}
                    disabled={!title.trim() || isCreating}
                    className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white"
                  >
                    <Headphones className="w-4 h-4 mr-2" />
                    {isCreating ? 'Starting...' : 'Start Huddle'}
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => setView('list')}
                    className="bg-gray-800/50 hover:bg-gray-700/50 border border-gray-600 text-gray-300 hover:text-white"
                  >
                    Cancel
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  )
}