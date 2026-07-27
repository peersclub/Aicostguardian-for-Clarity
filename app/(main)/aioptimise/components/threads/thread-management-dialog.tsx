'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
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
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Edit, Users, Settings, Archive, Trash2, UserPlus,
  Mail, Crown, Eye, ExternalLink, X, Check,
  AlertTriangle, Shield, Globe, Copy, Share2, Link2,
  Loader2, Lock, QrCode, AlertCircle, Edit3
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { formatDistanceToNow } from 'date-fns'
import QRCode from 'qrcode'

interface ThreadManagementDialogProps {
  isOpen: boolean
  onClose: () => void
  thread: {
    id: string
    title: string
    description?: string | null
    threadType: string
    hasExternalUsers: boolean
    collaborators?: any[]
    sharedWithEmails?: string[]
    isArchived: boolean
    isStarred: boolean
    isPinned: boolean
    isShared: boolean
    shareId?: string | null
    isForwardingAllowed: boolean
  }
  organizationMembers?: any[]
  currentUser: {
    id: string
    name?: string
    email: string
    image?: string | null
  }
  onUpdateThread: (threadId: string, updates: any) => Promise<void>
  onInviteMember: (threadId: string, memberId: string, role: string) => Promise<void>
  onRemoveMember: (threadId: string, memberId: string) => Promise<void>
  onArchiveThread: (threadId: string) => Promise<void>
  onDeleteThread: (threadId: string) => Promise<void>
  onShare?: (options: ShareOptions) => Promise<{ shareUrl: string }>
  onUnshare?: () => Promise<void>
  onAddCollaborator?: (email: string, role: string) => Promise<void>
  onRemoveCollaborator?: (collaboratorId: string) => Promise<void>
  onUpdateCollaboratorRole?: (collaboratorId: string, role: string) => Promise<void>
}

interface ShareOptions {
  requireAuth: boolean
  allowEdit: boolean
  expiresAt?: Date
  maxCollaborators?: number
}

export function ThreadManagementDialog({
  isOpen,
  onClose,
  thread,
  organizationMembers = [],
  currentUser,
  onUpdateThread,
  onInviteMember,
  onRemoveMember,
  onArchiveThread,
  onDeleteThread,
  onShare,
  onUnshare,
  onAddCollaborator,
  onRemoveCollaborator,
  onUpdateCollaboratorRole,
}: ThreadManagementDialogProps) {
  const [activeTab, setActiveTab] = useState('edit')
  const [isLoading, setIsLoading] = useState(false)

  // Edit form state
  const [title, setTitle] = useState(thread.title)

  const [description, setDescription] = useState(thread.description || '')
  const [isForwardingAllowed, setIsForwardingAllowed] = useState(thread.isForwardingAllowed)

  // Share state
  const [shareUrl, setShareUrl] = useState('')
  const [qrCodeUrl, setQrCodeUrl] = useState('')
  const [isSharing, setIsSharing] = useState(false)
  const [isCopied, setIsCopied] = useState(false)
  const [requireAuth, setRequireAuth] = useState(true)
  const [allowEdit, setAllowEdit] = useState(false)
  const [expiresIn, setExpiresIn] = useState('never')
  const [maxCollaborators, setMaxCollaborators] = useState<number | undefined>()

  // Invite state
  const [selectedMemberId, setSelectedMemberId] = useState('')
  const [selectedRole, setSelectedRole] = useState('VIEWER')
  const [externalEmail, setExternalEmail] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [invitingMemberIds, setInvitingMemberIds] = useState<Set<string>>(new Set())

  // Pending invitations
  const [pendingInvitations, setPendingInvitations] = useState<any[]>([])

  useEffect(() => {
    if (isOpen) {
      setTitle(thread.title)
      setDescription(thread.description || '')
      setIsForwardingAllowed(thread.isForwardingAllowed)
      fetchPendingInvitations()

      // Generate share URL if thread is shared
      if (thread.isShared && thread.shareId) {
        const url = `${window.location.origin}/aioptimise/shared/${thread.shareId}`
        setShareUrl(url)
        generateQRCode(url)
      }
    }
  }, [isOpen, thread.id, thread.isShared, thread.shareId])

  const fetchPendingInvitations = async () => {
    try {
      const response = await fetch(`/api/aioptimise/threads/${thread.id}/invite`)
      if (response.ok) {
        const data = await response.json()
        setPendingInvitations(data.invitations || [])
      }
    } catch (error) {
      console.error('Failed to fetch pending invitations:', error)
    }
  }

  const generateQRCode = async (url: string) => {
    try {
      const qr = await QRCode.toDataURL(url, {
        width: 200,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      })
      setQrCodeUrl(qr)
    } catch (error) {
      console.error('Failed to generate QR code:', error)
    }
  }

  const handleUpdateThread = async () => {
    if (!title.trim()) return

    setIsLoading(true)
    try {
      await onUpdateThread(thread.id, {
        title: title.trim(),
        description: description.trim() || undefined,
        isForwardingAllowed
      })
      toast.success('Thread updated successfully')
    } catch (error) {
      toast.error('Failed to update thread')
    } finally {
      setIsLoading(false)
    }
  }

  const handleShare = async () => {
    if (!onShare) {
      toast.error('Share functionality not available')
      return
    }

    setIsSharing(true)
    try {
      const options: ShareOptions = {
        requireAuth,
        allowEdit,
      }

      if (expiresIn !== 'never') {
        const expiresAt = new Date()
        switch (expiresIn) {
          case '1hour':
            expiresAt.setHours(expiresAt.getHours() + 1)
            break
          case '1day':
            expiresAt.setDate(expiresAt.getDate() + 1)
            break
          case '1week':
            expiresAt.setDate(expiresAt.getDate() + 7)
            break
          case '1month':
            expiresAt.setMonth(expiresAt.getMonth() + 1)
            break
        }
        options.expiresAt = expiresAt
      }

      if (maxCollaborators) {
        options.maxCollaborators = maxCollaborators
      }

      const result = await onShare(options)
      setShareUrl(result.shareUrl)
      await generateQRCode(result.shareUrl)
      toast.success('Thread shared successfully!')
    } catch (error) {
      toast.error('Failed to share thread')
    } finally {
      setIsSharing(false)
    }
  }

  const handleUnshare = async () => {
    if (!onUnshare) {
      toast.error('Unshare functionality not available')
      return
    }

    setIsSharing(true)
    try {
      await onUnshare()
      setShareUrl('')
      setQrCodeUrl('')
      toast.success('Thread sharing disabled')
    } catch (error) {
      toast.error('Failed to unshare thread')
    } finally {
      setIsSharing(false)
    }
  }

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(shareUrl)
    setIsCopied(true)
    toast.success('Link copied to clipboard!')
    setTimeout(() => setIsCopied(false), 2000)
  }

  const copyThreadLink = () => {
    const url = `${window.location.origin}/aioptimise?thread=${thread.id}`
    navigator.clipboard.writeText(url)
    toast.success('Thread link copied to clipboard')
  }

  const handleInviteMember = async () => {
    if (!selectedMemberId) return

    setIsLoading(true)
    try {
      await onInviteMember(thread.id, selectedMemberId, selectedRole)
      setSelectedMemberId('')
      setSelectedRole('VIEWER')
      await fetchPendingInvitations()
      toast.success('Invitation sent successfully')
    } catch (error) {
      toast.error('Failed to send invitation')
    } finally {
      setIsLoading(false)
    }
  }

  const handleInviteOrganizationMember = async (memberId: string, role: string) => {
    setInvitingMemberIds(prev => new Set(prev).add(memberId))
    try {
      const response = await fetch(`/api/aioptimise/threads/${thread.id}/invite`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          memberId,
          role,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to send invitation')
      }

      const result = await response.json()
      toast.success(result.message || 'Invitation sent successfully!')
      await fetchPendingInvitations()
    } catch (error) {
      console.error('Failed to invite member:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to send invitation')
    } finally {
      setInvitingMemberIds(prev => {
        const newSet = new Set(prev)
        newSet.delete(memberId)
        return newSet
      })
    }
  }

  const handleInviteExternal = async () => {
    if (!externalEmail.trim() || !externalEmail.includes('@')) {
      toast.error('Please enter a valid email address')
      return
    }

    setIsLoading(true)
    try {
      // Call API directly to send external invitation
      const response = await fetch(`/api/aioptimise/threads/${thread.id}/collaborators`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: externalEmail,
          role: selectedRole,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to send invitation')
      }

      const result = await response.json()
      setExternalEmail('')
      toast.success(result.message || `Invitation sent to ${externalEmail}`)
      await fetchPendingInvitations()
    } catch (error) {
      console.error('Failed to invite external user:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to send invitation')
    } finally {
      setIsLoading(false)
    }
  }

  const handleRemoveCollaborator = async (collaboratorId: string) => {
    if (onRemoveCollaborator) {
      try {
        await onRemoveCollaborator(collaboratorId)
        toast.success('Collaborator removed')
      } catch (error) {
        toast.error('Failed to remove collaborator')
      }
    } else {
      try {
        await onRemoveMember(thread.id, collaboratorId)
        toast.success('Collaborator removed')
      } catch (error) {
        toast.error('Failed to remove collaborator')
      }
    }
  }

  const handleArchiveThread = async () => {
    if (thread.isArchived) return

    setIsLoading(true)
    try {
      await onArchiveThread(thread.id)
      toast.success('Thread archived successfully')
      onClose()
    } catch (error) {
      toast.error('Failed to archive thread')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteThread = async () => {
    setIsLoading(true)
    try {
      await onDeleteThread(thread.id)
      toast.success('Thread deleted successfully')
      onClose()
    } catch (error) {
      toast.error('Failed to delete thread')
    } finally {
      setIsLoading(false)
    }
  }

  const filteredOrgMembers = organizationMembers.filter(member => {
    // Filter out current user and existing collaborators
    const isCurrentUser = member.id === currentUser.id
    const isAlreadyCollaborator = thread.collaborators?.some(collab => collab.userId === member.id)

    if (isCurrentUser || isAlreadyCollaborator) return false
    if (!searchTerm) return true

    return (
      member.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.jobTitle?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })

  const availableMembers = organizationMembers.filter(member =>
    !thread.collaborators?.some(collab => collab.userId === member.id) &&
    member.id !== currentUser.id
  )

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return <Crown className="w-3 h-3" />
      case 'EDITOR':
        return <Edit3 className="w-3 h-3" />
      default:
        return <Eye className="w-3 h-3" />
    }
  }

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-purple-500/20 text-purple-400'
      case 'EDITOR':
        return 'bg-blue-500/20 text-blue-400'
      default:
        return 'bg-gray-500/20 text-gray-400'
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border-gray-700 text-white max-w-3xl w-full h-[600px] flex flex-col overflow-hidden">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-indigo-400" />
            Manage Thread
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Edit thread settings, share, invite members, and manage permissions
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
          <TabsList className="grid w-full grid-cols-5 bg-gray-800/50 flex-shrink-0">
            <TabsTrigger value="edit" className="flex items-center gap-2 text-xs sm:text-sm">
              <Edit className="w-4 h-4" />
              <span className="hidden sm:inline">Edit</span>
            </TabsTrigger>
            <TabsTrigger value="share" className="flex items-center gap-2 text-xs sm:text-sm">
              <Link2 className="w-4 h-4" />
              <span className="hidden sm:inline">Share</span>
            </TabsTrigger>
            <TabsTrigger value="invite" className="flex items-center gap-2 text-xs sm:text-sm">
              <UserPlus className="w-4 h-4" />
              <span className="hidden sm:inline">Invite</span>
            </TabsTrigger>
            <TabsTrigger value="members" className="flex items-center gap-2 text-xs sm:text-sm">
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">Members</span>
              <Badge variant="secondary" className="ml-1 h-5 min-w-5 px-1 text-xs">
                {(thread.collaborators?.filter((c: any) => c.acceptedAt).length || 0) + 1}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2 text-xs sm:text-sm">
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Settings</span>
            </TabsTrigger>
          </TabsList>

          {/* EDIT TAB */}
          <TabsContent value="edit" className="flex-1 space-y-4 overflow-y-auto p-4 mt-0 min-h-0">
            <div>
              <label className="text-sm font-medium text-gray-300 mb-2 block">
                Thread Title
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-gray-800/50 border-gray-600 text-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-300 mb-2 block">
                Description
              </label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-gray-800/50 border-gray-600 text-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-indigo-500/20"
                rows={4}
                placeholder="Add a description to help collaborators understand this thread..."
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                onClick={handleUpdateThread}
                disabled={isLoading || !title.trim()}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                {isLoading ? 'Updating...' : 'Update Thread'}
              </Button>
              <Button
                onClick={copyThreadLink}
                variant="secondary"
                className="bg-gray-800/50 hover:bg-gray-700/50 border border-gray-600"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy Link
              </Button>
            </div>
          </TabsContent>

          {/* SHARE TAB */}
          <TabsContent value="share" className="flex-1 space-y-4 overflow-y-auto p-4 mt-0 min-h-0">
            {thread.isShared ? (
              <>
                <div className="space-y-3">
                  <Label className="text-gray-200">Share URL</Label>
                  <div className="flex gap-2">
                    <Input
                      value={shareUrl}
                      readOnly
                      className="bg-gray-800/50 text-gray-200 border-gray-600 focus:border-indigo-500/50"
                    />
                    <Button
                      onClick={handleCopyLink}
                      variant="outline"
                      size="icon"
                      className="border-gray-600 hover:bg-gray-800/50 text-gray-400 hover:text-gray-200"
                    >
                      {isCopied ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>

                {qrCodeUrl && (
                  <div className="space-y-3">
                    <Label className="text-gray-200">QR Code</Label>
                    <div className="flex justify-center p-4 bg-white rounded-lg">
                      <img src={qrCodeUrl} alt="QR Code" className="w-48 h-48" />
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-600">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-300">
                      Anyone with the link can {allowEdit ? 'edit' : 'view'}
                    </span>
                  </div>
                  <Button
                    onClick={handleUnshare}
                    variant="destructive"
                    size="sm"
                    disabled={isSharing}
                  >
                    Disable Sharing
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-center py-8 space-y-4">
                <div className="p-3 bg-gray-800/50 rounded-full w-fit mx-auto">
                  <Lock className="h-8 w-8 text-gray-400" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-white">
                    Thread is private
                  </h3>
                  <p className="text-sm text-gray-400 mt-1">
                    Enable sharing to generate a public link
                  </p>
                </div>
                <Button onClick={handleShare} disabled={isSharing} className="bg-indigo-600 hover:bg-indigo-700">
                  {isSharing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Enabling...
                    </>
                  ) : (
                    <>
                      <Link2 className="h-4 w-4 mr-2" />
                      Enable Sharing
                    </>
                  )}
                </Button>
              </div>
            )}
          </TabsContent>

          {/* INVITE TAB */}
          <TabsContent value="invite" className="flex-1 space-y-4 overflow-y-auto p-4 mt-0 min-h-0">
            <div className="space-y-4">
              {/* Organization Members Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-gray-200">Organization Members</Label>
                  <div className="text-xs text-gray-400">
                    {filteredOrgMembers.length} available
                  </div>
                </div>

                {(organizationMembers?.length ?? 0) > 0 && (
                  <Input
                    placeholder="Search members by name, email, or department..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-gray-800/50 text-gray-200 border-gray-600 focus:border-indigo-500/50"
                  />
                )}

                <ScrollArea className="h-[250px] border rounded-lg border-gray-600">
                  {(organizationMembers?.length ?? 0) === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center p-8">
                      <AlertCircle className="h-12 w-12 text-gray-500 mb-3" />
                      <p className="text-sm text-gray-400">
                        No organization members found
                      </p>
                    </div>
                  ) : filteredOrgMembers.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center p-8">
                      <Users className="h-12 w-12 text-gray-500 mb-3" />
                      <p className="text-sm text-gray-400">
                        {searchTerm ? 'No members match your search' : 'All members are already collaborators'}
                      </p>
                    </div>
                  ) : (
                    <div className="p-4 space-y-3">
                      {filteredOrgMembers.map((member) => {
                        const isInviting = invitingMemberIds.has(member.id)
                        return (
                          <div
                            key={member.id}
                            className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg border border-gray-700/50 hover:border-gray-600/50 transition-colors"
                          >
                            <div className="flex items-center gap-3 flex-1">
                              <Avatar className="h-10 w-10">
                                <AvatarImage src={member.image} />
                                <AvatarFallback className="bg-indigo-500/20 text-indigo-300 text-sm">
                                  {member.name?.[0] || member.email[0].toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium text-gray-200">
                                    {member.name || member.email}
                                  </span>
                                  {member.role && (
                                    <Badge variant="outline" className="text-xs border-gray-600 text-gray-400">
                                      {member.role}
                                    </Badge>
                                  )}
                                </div>
                                <div className="flex items-center gap-2 text-xs text-gray-400">
                                  {member.jobTitle && <span>{member.jobTitle}</span>}
                                  {member.department && member.jobTitle && <span>•</span>}
                                  {member.department && <span>{member.department}</span>}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Select
                                defaultValue="VIEWER"
                                onValueChange={(value) => handleInviteOrganizationMember(member.id, value)}
                              >
                                <SelectTrigger className="w-[100px] bg-gray-800/50 border-gray-600 text-gray-300 text-xs">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-gray-800/95 backdrop-blur-xl border-gray-700">
                                  <SelectItem value="VIEWER" className="text-gray-300">Viewer</SelectItem>
                                  <SelectItem value="EDITOR" className="text-gray-300">Editor</SelectItem>
                                  <SelectItem value="ADMIN" className="text-gray-300">Admin</SelectItem>
                                </SelectContent>
                              </Select>
                              {isInviting && (
                                <Loader2 className="h-4 w-4 animate-spin text-indigo-400" />
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </ScrollArea>
              </div>

              {/* External Email Invitation */}
              <div className="pt-4 border-t border-gray-700">
                <Label className="text-gray-200 mb-3 block">Invite by Email</Label>
                <div className="flex gap-2">
                  <Input
                    type="email"
                    placeholder="email@example.com"
                    value={externalEmail}
                    onChange={(e) => setExternalEmail(e.target.value)}
                    className="bg-gray-800/50 text-gray-200 border-gray-600 focus:border-indigo-500/50"
                  />
                  <Select value={selectedRole} onValueChange={setSelectedRole}>
                    <SelectTrigger className="w-[110px] bg-gray-800/50 border-gray-600 text-gray-300">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800/95 backdrop-blur-xl border-gray-700">
                      <SelectItem value="VIEWER" className="text-gray-300">Viewer</SelectItem>
                      <SelectItem value="EDITOR" className="text-gray-300">Editor</SelectItem>
                      <SelectItem value="ADMIN" className="text-gray-300">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    onClick={handleInviteExternal}
                    disabled={isLoading || !externalEmail.trim()}
                    className="bg-indigo-600 hover:bg-indigo-700"
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Invite
                  </Button>
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  Send an invitation to someone outside your organization
                </p>
              </div>
            </div>
          </TabsContent>

          {/* MEMBERS TAB */}
          <TabsContent value="members" className="flex-1 space-y-4 overflow-y-auto p-4 mt-0 min-h-0">
            <div>
              <h3 className="text-sm font-medium text-gray-300 mb-3">Current Collaborators</h3>
              <div className="space-y-2">
                {/* Thread Owner */}
                <div className="flex items-center justify-between p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={currentUser.image ?? undefined} />
                      <AvatarFallback>
                        {currentUser.name?.[0] || currentUser.email[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="text-sm text-white flex items-center gap-2">
                        {currentUser.name || currentUser.email}
                        <Badge variant="secondary" className="text-xs bg-indigo-500/20 text-indigo-400">
                          You (Owner)
                        </Badge>
                      </div>
                      <div className="text-xs text-gray-400">
                        {currentUser.email}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Collaborators */}
                {thread.collaborators && (thread.collaborators?.length ?? 0) > 0 ? (
                  thread.collaborators.map((collaborator) => (
                    <div
                      key={collaborator.id}
                      className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg border border-gray-700/50"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={collaborator.user?.image || collaborator.image} />
                          <AvatarFallback>
                            {collaborator.user?.name?.[0] || collaborator.user?.email?.[0] || collaborator.name?.[0] || collaborator.email?.[0] || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="text-sm text-white">
                            {collaborator.user?.name || collaborator.name || collaborator.user?.email || collaborator.email || 'Unknown User'}
                          </div>
                          <div className="text-xs text-gray-400">
                            {collaborator.user?.email || collaborator.email || 'No email'}
                          </div>
                          {collaborator.joinedAt && (
                            <div className="text-xs text-gray-500">
                              Joined {formatDistanceToNow(new Date(collaborator.joinedAt))} ago
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="secondary"
                          className={cn("text-xs", getRoleBadgeVariant(collaborator.role))}
                        >
                          {getRoleIcon(collaborator.role)}
                          <span className="ml-1">{collaborator.role}</span>
                        </Badge>
                        {collaborator.userId !== currentUser.id && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleRemoveCollaborator(collaborator.id)}
                            className="text-red-400 hover:text-red-300 hover:bg-red-500/10 h-8 w-8 p-0"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <Users className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                    <p className="text-sm text-gray-400">No collaborators yet</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Invite team members from the "Invite" tab
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* External Collaborators */}
            {thread.sharedWithEmails && thread.sharedWithEmails.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-300 mb-3">External Collaborators</h3>
                <div className="space-y-2">
                  {thread.sharedWithEmails.map((email) => (
                    <div
                      key={email}
                      className="flex items-center justify-between p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <ExternalLink className="w-5 h-5 text-amber-400" />
                        <div>
                          <div className="text-sm text-white">{email}</div>
                          <div className="text-xs text-amber-400">External collaborator</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Pending Invitations */}
            {pendingInvitations.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-300 mb-3">Pending Invitations</h3>
                <div className="space-y-2">
                  {pendingInvitations.map((invitation) => (
                    <div
                      key={invitation.id}
                      className="flex items-center justify-between p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={invitation.user?.image} />
                          <AvatarFallback>
                            {invitation.user?.name?.[0] || invitation.user?.email?.[0] || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="text-sm text-white">
                            {invitation.user?.name || invitation.user?.email || 'Unknown User'}
                          </div>
                          <div className="text-xs text-yellow-400">Pending invitation</div>
                        </div>
                        <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-400 text-xs">
                          {invitation.role}
                        </Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={async () => {
                          try {
                            // Use dedicated cancellation endpoint for better UX (sends notification to invitee)
                            const response = await fetch(
                              `/api/aioptimise/threads/${thread.id}/invite/${invitation.id}/cancel`,
                              { method: 'DELETE' }
                            )
                            if (response.ok) {
                              const result = await response.json()
                              toast.success(result.message || 'Invitation canceled')
                              await fetchPendingInvitations()
                            } else {
                              const error = await response.json()
                              throw new Error(error.error || 'Failed to cancel invitation')
                            }
                          } catch (error) {
                            console.error('Failed to cancel invitation:', error)
                            toast.error(error instanceof Error ? error.message : 'Failed to cancel invitation')
                          }
                        }}
                        className="h-8 w-8 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        title="Cancel invitation"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          {/* SETTINGS TAB */}
          <TabsContent value="settings" className="flex-1 space-y-6 overflow-y-auto p-4 mt-0 min-h-0">
            {/* Privacy Settings */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <Lock className="w-4 h-4" />
                Privacy Settings
              </h3>

              <div className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg">
                <div className="space-y-0.5">
                  <Label className="text-gray-200">Allow Forwarding</Label>
                  <p className="text-xs text-gray-400">
                    Allow messages from this thread to be forwarded
                  </p>
                </div>
                <Switch
                  checked={isForwardingAllowed}
                  onCheckedChange={(checked) => {
                    setIsForwardingAllowed(checked);
                    // Auto-save or wait for explicit save? 
                    // The original code uses a dedicated update button in "Edit" tab, 
                    // but here in "Settings" tab, there isn't a global save button shown in view.
                    // The "Settings" tab content ends at line 1022. 
                    // Checking lines 800+ again... There is NO save button in Settings tab.
                    // I should probably trigger update immediately or add a save button.
                    // Given the "Danger Zone" precedents usually act immediately or via confirmation, 
                    // but Share switches (requireAuth, allowEdit) seem to only set state.
                    // Wait, `handleShare` uses `requireAuth` state.
                    // But `handleUpdateThread` is ONLY in the "Edit" tab (lines 488-530).
                    // So changes in "Settings" tab might be lost if there's no save button?
                    // Actually `handleShare` (line 191) uses the state `requireAuth`.
                    // BUT `handleUpdateThread` uses `title`, `description` AND now `isForwardingAllowed`.
                    // The Save button is only in the "Edit" tab!
                    // This is a flaw in the existing UI structure or my understanding.
                    // Let me check if there's a save button in Settings tab.
                    // Lines 923-1022 show "Share Settings" and "Danger Zone". No save button.
                    // So `requireAuth` and `allowEdit` are only used when you click "Enable Sharing" (handleShare).
                    // But `isForwardingAllowed` is a thread property, not a share property.
                    // I should probably trigger `onUpdateThread` immediately when toggled.
                    onUpdateThread(thread.id, { isForwardingAllowed: checked }).then(() => toast.success('Privacy settings updated'));
                  }}
                />
              </div>
            </div>

            {/* Share Settings */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Share Settings
              </h3>

              <div className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg">
                <div className="space-y-0.5">
                  <Label className="text-gray-200">Require Authentication</Label>
                  <p className="text-xs text-gray-400">
                    Users must sign in to access the thread
                  </p>
                </div>
                <Switch
                  checked={requireAuth}
                  onCheckedChange={setRequireAuth}
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg">
                <div className="space-y-0.5">
                  <Label className="text-gray-200">Allow Editing</Label>
                  <p className="text-xs text-gray-400">
                    Anyone with the link can add messages
                  </p>
                </div>
                <Switch
                  checked={allowEdit}
                  onCheckedChange={setAllowEdit}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-200">Link Expiration</Label>
                <Select value={expiresIn} onValueChange={setExpiresIn}>
                  <SelectTrigger className="bg-gray-800/50 border-gray-600 text-gray-300">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800/95 backdrop-blur-xl border-gray-700">
                    <SelectItem value="never" className="text-gray-300">Never</SelectItem>
                    <SelectItem value="1hour" className="text-gray-300">1 Hour</SelectItem>
                    <SelectItem value="1day" className="text-gray-300">1 Day</SelectItem>
                    <SelectItem value="1week" className="text-gray-300">1 Week</SelectItem>
                    <SelectItem value="1month" className="text-gray-300">1 Month</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-200">Max Collaborators</Label>
                <Input
                  type="number"
                  placeholder="Unlimited"
                  value={maxCollaborators || ''}
                  onChange={(e) => setMaxCollaborators(e.target.value ? parseInt(e.target.value) : undefined)}
                  className="bg-gray-800/50 border-gray-600 text-white focus:border-indigo-500/50"
                />
                <p className="text-xs text-gray-400">
                  Leave empty for unlimited collaborators
                </p>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="pt-4">
              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                <h3 className="text-sm font-medium text-red-400 mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Danger Zone
                </h3>
                <p className="text-sm text-gray-400 mb-4">
                  These actions cannot be undone. Please be certain.
                </p>

                <div className="space-y-3">
                  <Button
                    onClick={handleArchiveThread}
                    disabled={isLoading || thread.isArchived}
                    variant="destructive"
                    className="w-full bg-amber-600 hover:bg-amber-700"
                  >
                    <Archive className="w-4 h-4 mr-2" />
                    {thread.isArchived ? 'Already Archived' : 'Archive Thread'}
                  </Button>

                  <Button
                    onClick={handleDeleteThread}
                    disabled={isLoading}
                    variant="destructive"
                    className="w-full"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Thread Permanently
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
