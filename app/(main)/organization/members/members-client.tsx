'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import {
  Users, UserPlus, Upload, Download, Search, Filter,
  Mail, Shield, Activity, DollarSign, Settings, Edit,
  Trash2, Ban, Check, X, AlertTriangle, FileText,
  MoreVertical, ChevronDown, UserCheck, UserX, Clock,
  Crown, User, Calendar, CheckCircle, AlertCircle, Key, Coins
} from 'lucide-react'
import { MemberLimitsModal } from './member-limits-modal'
import { MemberRolesModal } from './member-roles-modal'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from '@/components/ui/use-toast'
import { Session } from 'next-auth'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface Member {
  id: string
  email: string
  name: string | null
  role: string
  department: string | null
  jobTitle: string | null
  lastActiveAt: Date | null
  createdAt: Date
  invitedBy: string | null
  acceptedAt: Date | null
  usage: {
    totalCost: number
    totalTokens: number
    lastUsed: Date | null
  }
  twoFactorEnabled?: boolean
  status?: 'active' | 'inactive' | 'pending'
  roles?: { id: string, name: string }[]
}

interface MembersClientProps {
  initialSession: Session
  organization: any
  userRole: string
}

export default function MembersClient({ initialSession, organization, userRole }: MembersClientProps) {
  const [members, setMembers] = useState<Member[]>([])
  const [invitations, setInvitations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedRole, setSelectedRole] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [selectedDateRange, setSelectedDateRange] = useState('all')
  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(new Set())
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [showBulkUploadModal, setShowBulkUploadModal] = useState(false)
  const [inviteEmails, setInviteEmails] = useState('')
  const [inviteRole, setInviteRole] = useState('USER')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [csrfToken, setCsrfToken] = useState<string | null>(null)

  // Confirmation dialog states
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)
  const [pendingCancelId, setPendingCancelId] = useState<string | null>(null)
  const [pendingCancelEmail, setPendingCancelEmail] = useState<string>('')
  const [showRemoveConfirm, setShowRemoveConfirm] = useState(false)
  const [pendingRemoveId, setPendingRemoveId] = useState<string | null>(null)
  const [pendingRemoveName, setPendingRemoveName] = useState<string>('')

  // Member Limits Modal state
  const [limitsModalOpen, setLimitsModalOpen] = useState(false)
  const [selectedMemberForLimits, setSelectedMemberForLimits] = useState<{ id: string, name: string } | null>(null)

  // Member Roles Modal state
  const [rolesModalOpen, setRolesModalOpen] = useState(false)
  const [selectedMemberForRoles, setSelectedMemberForRoles] = useState<{ id: string, name: string, roles: any[] } | null>(null)

  // Stats
  const [stats, setStats] = useState({
    totalMembers: 0,
    activeMembers: 0,
    pendingInvites: 0,
    totalSpend: 0,
    avgSpendPerUser: 0,
    memberLimit: organization.maxUsers || null
  })

  useEffect(() => {
    // Fetch CSRF token
    fetch('/api/csrf')
      .then(res => res.json())
      .then(data => setCsrfToken(data.token))
      .catch(err => console.error('Failed to fetch CSRF token:', err))

    fetchMembers()
    fetchInvitations()
    fetchStats()
  }, [])

  const fetchMembers = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/organization/members', { cache: 'no-store' })
      const data = await res.json()

      // Only update members if the API call was successful
      // This prevents API errors from wiping out the list
      if (res.ok && data.members) {
        // Add status based on lastActiveAt and acceptedAt
        const membersWithStatus = data.members.map((member: Member) => ({
          ...member,
          status: member.acceptedAt ?
            (member.lastActiveAt && new Date(member.lastActiveAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) ? 'active' : 'inactive')
            : 'pending',
          twoFactorEnabled: Math.random() > 0.5 // Mock 2FA status
        }))

        setMembers(membersWithStatus)
      } else if (!res.ok) {
        console.error('Failed to fetch members:', data.error)
        toast({
          title: 'Error',
          description: data.error || 'Failed to load team members',
          variant: 'destructive'
        })
      }
    } catch (error) {
      console.error('Failed to fetch members:', error)
      toast({
        title: 'Error',
        description: 'Failed to load team members',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchInvitations = async () => {
    try {
      const res = await fetch('/api/organization/invitations', { cache: 'no-store' })
      const data = await res.json()
      // Only update invitations if the API call was successful
      // This prevents API errors from wiping out the list
      if (res.ok && data.invitations) {
        setInvitations(data.invitations)
      } else if (!res.ok) {
        console.error('Failed to fetch invitations:', data.error)
      }
    } catch (error) {
      console.error('Failed to fetch invitations:', error)
    }
  }

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/organization/stats')
      const data = await res.json()
      setStats(data)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    }
  }

  const handleInviteMember = async () => {
    const emailList = inviteEmails.split(',').map(e => e.trim()).filter(e => e)

    if (emailList.length === 0) {
      toast({
        title: 'Error',
        description: 'Please enter at least one email address',
        variant: 'destructive'
      })
      return
    }

    // Optimistic update - add invitations immediately
    const optimisticInvitations = emailList.map((email, index) => ({
      id: `temp-${Date.now()}-${index}`,
      email,
      role: inviteRole,
      createdAt: new Date(),
      status: 'pending'
    }))
    setInvitations(prev => [...prev, ...optimisticInvitations])
    setShowInviteModal(false)
    setInviteEmails('')

    try {
      const headers: HeadersInit = { 'Content-Type': 'application/json' }
      if (csrfToken) {
        headers['x-csrf-token'] = csrfToken
      }

      const res = await fetch('/api/organization/members/invite', {
        method: 'POST',
        headers,
        body: JSON.stringify({ emails: emailList, role: inviteRole })
      })

      const data = await res.json()

      if (res.ok) {
        toast({
          title: 'Success',
          description: `Invited ${emailList.length} member(s) successfully`
        })

        // Replace optimistic data with real data returned from the API
        // This avoids race conditions where fetchInvitations might happen too quickly
        if (data.invitations && Array.isArray(data.invitations)) {
          setInvitations(prev => {
            // Remove optimistic invitations
            const withoutOptimistic = prev.filter(inv => !inv.id.startsWith('temp-'))
            // Add the real ones returned from the API
            return [...withoutOptimistic, ...data.invitations]
          })
        } else {
          // Fallback if no data returned (unlikely)
          await fetchInvitations()
        }
      } else {
        // Revert optimistic update on failure
        setInvitations(prev => prev.filter(inv => !inv.id.startsWith('temp-')))
        toast({
          title: 'Error',
          description: data.error || 'Failed to send invitations',
          variant: 'destructive'
        })
      }
    } catch (error) {
      // Revert optimistic update on error
      setInvitations(prev => prev.filter(inv => !inv.id.startsWith('temp-')))
      toast({
        title: 'Error',
        description: 'Failed to send invitations',
        variant: 'destructive'
      })
    }
  }

  const handleBulkUpload = async (file: File) => {
    const formData = new FormData()
    formData.append('file', file)

    try {
      const headers: HeadersInit = {}
      if (csrfToken) {
        headers['x-csrf-token'] = csrfToken
      }

      const res = await fetch('/api/organization/members/bulk-upload', {
        method: 'POST',
        headers,
        body: formData
      })

      const data = await res.json()

      if (res.ok) {
        toast({
          title: 'Success',
          description: `Successfully processed ${data.processed} members`
        })
        setShowBulkUploadModal(false)
        fetchMembers()
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to upload file',
        variant: 'destructive'
      })
    }
  }

  const handleRemoveMember = async (memberId: string) => {
    try {
      const headers: HeadersInit = { 'Content-Type': 'application/json' }
      if (csrfToken) {
        headers['x-csrf-token'] = csrfToken
      }

      const res = await fetch(`/api/organization/members/${memberId}`, {
        method: 'DELETE',
        headers
      })

      if (res.ok) {
        toast({
          title: 'Success',
          description: 'Member removed successfully'
        })
        fetchMembers()
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to remove member',
        variant: 'destructive'
      })
    }
  }

  const handleUpdateRole = async (memberId: string, newRole: string) => {
    try {
      const headers: HeadersInit = { 'Content-Type': 'application/json' }
      if (csrfToken) {
        headers['x-csrf-token'] = csrfToken
      }

      const res = await fetch(`/api/organization/members/${memberId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ role: newRole })
      })

      if (res.ok) {
        toast({
          title: 'Success',
          description: 'Role updated successfully'
        })
        fetchMembers()
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update role',
        variant: 'destructive'
      })
    }
  }

  // Trigger confirmation dialog for cancel invitation
  const confirmCancelInvitation = (invitationId: string, email: string) => {
    setPendingCancelId(invitationId)
    setPendingCancelEmail(email)
    setShowCancelConfirm(true)
  }

  const handleCancelInvitation = async () => {
    if (!pendingCancelId) return

    setShowCancelConfirm(false)

    // Optimistic update - remove immediately
    const previousInvitations = invitations
    setInvitations(prev => prev.filter(inv => inv.id !== pendingCancelId))

    try {
      const headers: HeadersInit = { 'Content-Type': 'application/json' }
      if (csrfToken) {
        headers['x-csrf-token'] = csrfToken
      }

      const res = await fetch(`/api/organization/invitations/${pendingCancelId}`, {
        method: 'DELETE',
        headers
      })

      if (res.ok) {
        toast({
          title: 'Success',
          description: 'Invitation cancelled successfully'
        })
      } else {
        // Revert on failure
        setInvitations(previousInvitations)
        const data = await res.json()
        toast({
          title: 'Error',
          description: data.error || 'Failed to cancel invitation',
          variant: 'destructive'
        })
      }
    } catch (error) {
      // Revert on error
      setInvitations(previousInvitations)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to cancel invitation',
        variant: 'destructive'
      })
    } finally {
      setPendingCancelId(null)
      setPendingCancelEmail('')
    }
  }

  const handleResendInvitation = async (invitationId: string) => {
    try {
      const headers: HeadersInit = { 'Content-Type': 'application/json' }
      if (csrfToken) {
        headers['x-csrf-token'] = csrfToken
      }

      const res = await fetch(`/api/organization/invitations/${invitationId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ action: 'resend' })
      })

      if (res.ok) {
        toast({
          title: 'Success',
          description: 'Invitation resent successfully'
        })
        fetchInvitations()
      } else {
        const data = await res.json()
        throw new Error(data.error || 'Failed to resend invitation')
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to resend invitation',
        variant: 'destructive'
      })
    }
  }

  // Bulk remove selected invitations
  const handleBulkRemoveInvitations = async () => {
    const selectedInvitationIds = Array.from(selectedMembers).filter(id =>
      invitations.some(inv => inv.id === id)
    )

    if (selectedInvitationIds.length === 0) {
      toast({
        title: 'Info',
        description: 'No invitations selected to remove'
      })
      return
    }

    // Optimistic update
    const previousInvitations = invitations
    setInvitations(prev => prev.filter(inv => !selectedInvitationIds.includes(inv.id)))
    setSelectedMembers(new Set())

    try {
      const headers: HeadersInit = { 'Content-Type': 'application/json' }
      if (csrfToken) {
        headers['x-csrf-token'] = csrfToken
      }

      // Delete all selected invitations
      await Promise.all(
        selectedInvitationIds.map(id =>
          fetch(`/api/organization/invitations/${id}`, {
            method: 'DELETE',
            headers
          })
        )
      )

      toast({
        title: 'Success',
        description: `Removed ${selectedInvitationIds.length} invitation(s)`
      })
    } catch (error) {
      setInvitations(previousInvitations)
      toast({
        title: 'Error',
        description: 'Failed to remove some invitations',
        variant: 'destructive'
      })
    }
  }

  // Export members to CSV
  const handleExportCSV = () => {
    const headers = ['Name', 'Email', 'Role', 'Status', 'Last Active', 'AI Cost']
    const rows = displayMembers.map(member => [
      member.name || 'Pending',
      member.email,
      member.role,
      member.status || 'pending',
      member.usage?.lastUsed ? new Date(member.usage.lastUsed).toLocaleDateString() : 'Never',
      member.usage?.totalCost ? `$${member.usage.totalCost.toFixed(2)}` : '$0.00'
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `members_export_${new Date().toISOString().split('T')[0]}.csv`
    link.click()

    toast({
      title: 'Success',
      description: `Exported ${displayMembers.length} members to CSV`
    })
  }

  // Calculate invitation expiry
  const getExpiryInfo = (createdAt: Date | string) => {
    const created = new Date(createdAt)
    const expiryDate = new Date(created.getTime() + 7 * 24 * 60 * 60 * 1000) // 7 days
    const now = new Date()
    const daysLeft = Math.ceil((expiryDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000))

    if (daysLeft <= 0) {
      return { text: 'Expired', color: 'text-red-500', urgent: true }
    } else if (daysLeft <= 2) {
      return { text: `${daysLeft}d left`, color: 'text-yellow-500', urgent: true }
    } else {
      return { text: `${daysLeft}d left`, color: 'text-green-500', urgent: false }
    }
  }

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery('')
    setSelectedRole('all')
    setSelectedStatus('all')
    setSelectedDateRange('all')
  }

  const hasActiveFilters = searchQuery || selectedRole !== 'all' || selectedStatus !== 'all' || selectedDateRange !== 'all'

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'OWNER':
      case 'SUPER_ADMIN':
        return Crown
      case 'ADMIN':
      case 'MANAGER':
        return Shield
      default:
        return User
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'OWNER':
      case 'SUPER_ADMIN':
        return 'text-yellow-400'
      case 'ADMIN':
      case 'MANAGER':
        return 'text-purple-400'
      default:
        return 'text-blue-400'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-400'
      case 'inactive': return 'text-gray-400'
      case 'pending': return 'text-yellow-400'
      default: return 'text-gray-400'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return CheckCircle
      case 'inactive': return AlertCircle
      case 'pending': return Clock
      default: return AlertCircle
    }
  }

  const formatLastActive = (lastActive: Date | null) => {
    if (!lastActive) return 'Never'
    const date = new Date(lastActive)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) return 'Just now'
    if (diffInHours < 24) return `${diffInHours}h ago`
    const diffInDays = Math.floor(diffInHours / 24)
    if (diffInDays < 7) return `${diffInDays}d ago`
    return date.toLocaleDateString()
  }

  const allMembersList = [
    ...members.map(m => ({ ...m, isInvitation: false })),
    ...invitations.map(inv => ({
      ...inv,
      status: 'pending' as const,
      role: inv.role || 'USER',
      usage: { totalCost: 0, totalTokens: 0, lastUsed: null },
      isInvitation: true
    }))
  ]

  // Date range filter helper
  const getDateRangeFilter = (dateRange: string) => {
    const now = new Date()
    switch (dateRange) {
      case 'today':
        return new Date(now.setHours(0, 0, 0, 0))
      case 'week':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      case 'month':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      case '3months':
        return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
      default:
        return null
    }
  }

  const filteredMembers = allMembersList.filter(member => {
    // Only search by name if it exists (invitations might not have names)
    const matchesSearch = (member.name?.toLowerCase().includes(searchQuery.toLowerCase()) || false) ||
      member.email.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesRole = selectedRole === 'all' || member.role === selectedRole

    // For pending invitations, we should show them if status is 'pending' or 'all'
    const matchesStatus = selectedStatus === 'all' ||
      (selectedStatus === 'pending' && member.status === 'pending') ||
      (member.status === selectedStatus)

    // Date range filter
    const minDate = getDateRangeFilter(selectedDateRange)
    const matchesDate = !minDate || (member.createdAt && new Date(member.createdAt) >= minDate)

    return matchesSearch && matchesRole && matchesStatus && matchesDate
  })

  // Use filteredMembers for display directly
  const displayMembers = filteredMembers

  return (
    <div className="min-h-screen bg-white dark:bg-black relative overflow-hidden">
      {/* Animated background gradient */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-100/30 via-white to-purple-100/30 dark:from-blue-900/20 dark:via-black dark:to-purple-900/20" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 dark:bg-blue-600/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/5 dark:bg-purple-600/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="relative z-10 min-h-screen py-6">
        <div className="max-w-7xl mx-auto px-6">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-blue-500/20 rounded-lg">
                    <Users className="w-6 h-6 text-blue-400" />
                  </div>
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Team Members</h1>
                </div>
                <p className="text-gray-600 dark:text-gray-400">Manage your team members, roles, and permissions</p>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleExportCSV}
                  variant="outline"
                  className="bg-white dark:bg-gray-900/50 border-gray-200 dark:border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
                <Button
                  onClick={() => setShowBulkUploadModal(true)}
                  variant="outline"
                  className="bg-white dark:bg-gray-900/50 border-gray-200 dark:border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Bulk Upload
                </Button>
                <Button
                  onClick={() => setShowInviteModal(true)}
                  className="bg-blue-600 text-white hover:bg-blue-700"
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Invite Member
                </Button>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 mb-6">
              <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none p-4">
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-blue-500" />
                  <div>
                    <div className="text-xl font-bold text-gray-900 dark:text-white">{members.length}</div>
                    <div className="text-gray-600 dark:text-gray-400 text-sm">Total Members</div>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none p-4">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <div>
                    <div className="text-xl font-bold text-gray-900 dark:text-white">
                      {members.filter(m => m.status === 'active').length}
                    </div>
                    <div className="text-gray-600 dark:text-gray-400 text-sm">Active</div>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none p-4">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-yellow-500" />
                  <div>
                    <div className="text-xl font-bold text-gray-900 dark:text-white">
                      {invitations.length}
                    </div>
                    <div className="text-gray-600 dark:text-gray-400 text-sm">Pending</div>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none p-4">
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5 text-purple-500" />
                  <div>
                    <div className="text-xl font-bold text-gray-900 dark:text-white">
                      {members.filter(m => m.role === 'ADMIN' || m.role === 'MANAGER' || m.role === 'OWNER' || m.role === 'SUPER_ADMIN').length}
                    </div>
                    <div className="text-gray-600 dark:text-gray-400 text-sm">Admins</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Filters */}
            <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none p-6 mb-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <Input
                    type="text"
                    placeholder="Search members..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <Select value={selectedRole} onValueChange={setSelectedRole}>
                  <SelectTrigger className="w-[180px] bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">
                    <SelectValue placeholder="All Roles" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-200 dark:border-gray-700">
                    <SelectItem value="all">All Roles</SelectItem>
                    <SelectItem value="OWNER">Owner</SelectItem>
                    <SelectItem value="ADMIN">Admin</SelectItem>
                    <SelectItem value="MANAGER">Manager</SelectItem>
                    <SelectItem value="USER">Member</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger className="w-[180px] bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-200 dark:border-gray-700">
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={selectedDateRange} onValueChange={setSelectedDateRange}>
                  <SelectTrigger className="w-[180px] bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">
                    <SelectValue placeholder="Joined Date" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-200 dark:border-gray-700">
                    <SelectItem value="all">All Time</SelectItem>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">Last 7 Days</SelectItem>
                    <SelectItem value="month">Last 30 Days</SelectItem>
                    <SelectItem value="3months">Last 3 Months</SelectItem>
                  </SelectContent>
                </Select>

                {hasActiveFilters && (
                  <Button
                    onClick={clearFilters}
                    variant="ghost"
                    size="sm"
                    className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  >
                    <X className="w-4 h-4 mr-1" />
                    Clear Filters
                  </Button>
                )}
              </div>
            </div>
          </motion.div>

          {/* Bulk Action Toolbar */}
          {selectedMembers.size > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl flex items-center justify-between"
            >
              <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                <CheckCircle className="w-5 h-5" />
                <span className="font-medium">{selectedMembers.size} selected</span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  onClick={handleBulkRemoveInvitations}
                  variant="outline"
                  size="sm"
                  className="text-red-600 border-red-300 hover:bg-red-50 dark:text-red-400 dark:border-red-700 dark:hover:bg-red-900/20"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Remove Selected
                </Button>
                <Button
                  onClick={() => setSelectedMembers(new Set())}
                  variant="ghost"
                  size="sm"
                  className="text-gray-500 dark:text-gray-400"
                >
                  Clear Selection
                </Button>
              </div>
            </motion.div>
          )}

          {/* Members Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="py-4 px-4 w-12">
                      <input
                        type="checkbox"
                        checked={selectedMembers.size > 0 && selectedMembers.size === displayMembers.length}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedMembers(new Set(displayMembers.map(m => m.id)))
                          } else {
                            setSelectedMembers(new Set())
                          }
                        }}
                        className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 dark:bg-gray-800"
                      />
                    </th>
                    <th className="text-left py-4 px-6 text-gray-600 dark:text-gray-300 font-medium">Member</th>
                    <th className="text-left py-4 px-6 text-gray-600 dark:text-gray-300 font-medium">Role</th>
                    <th className="text-left py-4 px-6 text-gray-600 dark:text-gray-300 font-medium">Custom Roles</th>
                    <th className="text-left py-4 px-6 text-gray-600 dark:text-gray-300 font-medium">Status</th>
                    <th className="text-left py-4 px-6 text-gray-600 dark:text-gray-300 font-medium">AI Usage</th>
                    <th className="text-left py-4 px-6 text-gray-600 dark:text-gray-300 font-medium">Last Active</th>
                    <th className="text-left py-4 px-6 text-gray-600 dark:text-gray-300 font-medium">Security</th>
                    <th className="text-center py-4 px-6 text-gray-600 dark:text-gray-300 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                  {loading ? (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-gray-500 dark:text-gray-400">
                        Loading members...
                      </td>
                    </tr>
                  ) : displayMembers.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-gray-500 dark:text-gray-400">
                        No members found
                      </td>
                    </tr>
                  ) : (
                    displayMembers.map((member) => {
                      const RoleIcon = getRoleIcon(member.role)
                      const StatusIcon = getStatusIcon(member.status!)

                      return (
                        <tr key={member.id} className={`hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors ${selectedMembers.has(member.id) ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}>
                          <td className="py-4 px-4">
                            <input
                              type="checkbox"
                              checked={selectedMembers.has(member.id)}
                              onChange={(e) => {
                                const newSelected = new Set(selectedMembers)
                                if (e.target.checked) {
                                  newSelected.add(member.id)
                                } else {
                                  newSelected.delete(member.id)
                                }
                                setSelectedMembers(newSelected)
                              }}
                              className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 dark:bg-gray-800"
                            />
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                                {member.name?.[0] || member.email[0].toUpperCase()}
                              </div>
                              <div>
                                <div className="text-gray-900 dark:text-white font-medium">{member.name || 'Pending'}</div>
                                <div className="text-gray-500 dark:text-gray-400 text-sm flex items-center gap-2">
                                  <Mail className="w-3 h-3" />
                                  {member.email}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="py-4 px-6">
                            <div className={`flex items-center gap-2 ${getRoleColor(member.role)}`}>
                              <RoleIcon className="w-4 h-4" />
                              <span className="capitalize font-medium">
                                {member.role.toLowerCase().replace('_', ' ')}
                              </span>
                            </div>
                          </td>

                          {/* Custom Roles Column */}
                          <td className="py-4 px-6">
                            {member.roles && member.roles.length > 0 ? (
                              <div className="flex flex-wrap gap-1 max-w-[200px]">
                                {member.roles.map((r: { id: string; name: string }) => (
                                  <Badge
                                    key={r.id}
                                    variant="outline"
                                    className="text-xs bg-purple-500/10 text-purple-400 border-purple-500/30 hover:bg-purple-500/20"
                                  >
                                    {r.name}
                                  </Badge>
                                ))}
                              </div>
                            ) : (
                              <span className="text-gray-500 dark:text-gray-500 text-sm">—</span>
                            )}
                          </td>

                          <td className="py-4 px-6">
                            <div className="flex flex-col gap-1">
                              <div className={`flex items-center gap-2 ${getStatusColor(member.status!)}`}>
                                <StatusIcon className="w-4 h-4" />
                                <span className="capitalize">{member.status}</span>
                              </div>
                              {/* Show expiry countdown for pending invitations */}
                              {member.isInvitation && member.createdAt && (() => {
                                const expiry = getExpiryInfo(member.createdAt)
                                return (
                                  <div className={`flex items-center gap-1 text-xs ${expiry.color}`}>
                                    <Clock className="w-3 h-3" />
                                    <span className={expiry.urgent ? 'font-semibold' : ''}>{expiry.text}</span>
                                  </div>
                                )
                              })()}
                            </div>
                          </td>

                          <td className="py-4 px-6">
                            <div className="text-gray-900 dark:text-white font-medium">
                              ${member.usage.totalCost.toFixed(2)}
                            </div>
                            <div className="text-gray-500 dark:text-gray-400 text-sm">This month</div>
                          </td>

                          <td className="py-4 px-6">
                            <div className="text-gray-900 dark:text-white">{formatLastActive(member.lastActiveAt)}</div>
                            {member.createdAt && (
                              <div className="text-gray-500 dark:text-gray-400 text-sm flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                Joined {new Date(member.createdAt).toLocaleDateString()}
                              </div>
                            )}
                          </td>

                          <td className="py-4 px-6">
                            <div className="flex items-center gap-2">
                              {member.twoFactorEnabled ? (
                                <div className="flex items-center gap-1 text-green-400">
                                  <Shield className="w-4 h-4" />
                                  <span className="text-sm">2FA</span>
                                </div>
                              ) : (
                                <div className="flex items-center gap-1 text-gray-400">
                                  <Key className="w-4 h-4" />
                                  <span className="text-sm">Basic</span>
                                </div>
                              )}
                            </div>
                          </td>

                          <td className="py-4 px-6">
                            <div className="flex items-center justify-center gap-2">
                              {/* For pending invitations - show resend and cancel */}
                              {member.isInvitation ? (
                                <>
                                  <Button
                                    onClick={() => handleResendInvitation(member.id)}
                                    variant="ghost"
                                    size="sm"
                                    className="text-blue-400 hover:text-blue-300 hover:bg-gray-700"
                                  >
                                    <Mail className="w-4 h-4 mr-1" />
                                    Resend
                                  </Button>
                                  <Button
                                    onClick={() => confirmCancelInvitation(member.id, member.email)}
                                    variant="ghost"
                                    size="sm"
                                    className="text-gray-400 hover:text-red-400 hover:bg-gray-700"
                                  >
                                    <X className="w-4 h-4" />
                                  </Button>
                                </>
                              ) : (
                                <>
                                  {/* For actual members - show role selector and actions */}
                                  {member.role !== 'OWNER' && member.role !== 'SUPER_ADMIN' && (
                                    <>
                                      <Select
                                        value={member.role}
                                        onValueChange={(value) => handleUpdateRole(member.id, value)}
                                      >
                                        <SelectTrigger className="w-24 h-8 bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-200 dark:border-gray-700">
                                          <SelectItem value="USER">Member</SelectItem>
                                          <SelectItem value="MANAGER">Manager</SelectItem>
                                          {userRole === 'OWNER' || userRole === 'SUPER_ADMIN' ? (
                                            <SelectItem value="ADMIN">Admin</SelectItem>
                                          ) : null}
                                        </SelectContent>
                                      </Select>
                                    </>
                                  )}

                                  {/* Dropdown menu for additional actions */}
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
                                      >
                                        <MoreVertical className="w-4 h-4" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-200 dark:border-gray-700">
                                      <DropdownMenuItem
                                        className="text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
                                        onClick={() => {
                                          // TODO: Open member details modal
                                          toast({
                                            title: 'View Profile',
                                            description: `Viewing ${member.name || member.email}'s profile`
                                          })
                                        }}
                                      >
                                        <User className="w-4 h-4 mr-2" />
                                        View Profile
                                      </DropdownMenuItem>
                                      <DropdownMenuItem
                                        className="text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
                                        onClick={() => {
                                          window.location.href = `mailto:${member.email}`
                                        }}
                                      >
                                        <Mail className="w-4 h-4 mr-2" />
                                        Send Email
                                      </DropdownMenuItem>

                                      <DropdownMenuItem
                                        className="text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
                                        onClick={() => {
                                          setSelectedMemberForLimits({ id: member.id, name: member.name || member.email })
                                          setLimitsModalOpen(true)
                                        }}
                                      >
                                        <Coins className="w-4 h-4 mr-2" />
                                        Set Limits
                                      </DropdownMenuItem>

                                      <DropdownMenuItem
                                        className="text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
                                        onClick={() => {
                                          setSelectedMemberForRoles({
                                            id: member.id,
                                            name: member.name || member.email,
                                            roles: member.roles || []
                                          })
                                          setRolesModalOpen(true)
                                        }}
                                      >
                                        <Shield className="w-4 h-4 mr-2" />
                                        Manage Roles
                                      </DropdownMenuItem>
                                      {member.role !== 'OWNER' && member.role !== 'SUPER_ADMIN' && (
                                        <>
                                          <DropdownMenuSeparator className="bg-gray-200 dark:bg-gray-700" />
                                          <DropdownMenuItem
                                            className="text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
                                            onClick={() => handleRemoveMember(member.id)}
                                          >
                                            <Trash2 className="w-4 h-4 mr-2" />
                                            Remove Member
                                          </DropdownMenuItem>
                                        </>
                                      )}
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Empty State */}
          {!loading && displayMembers.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-center py-12"
            >
              <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 mb-2">No members found</p>
              <p className="text-gray-500 text-sm">Try adjusting your search or filters</p>
            </motion.div>
          )}
        </div>
      </div>

      {/* Invite Member Modal */}
      <Dialog open={showInviteModal} onOpenChange={setShowInviteModal}>
        <DialogContent className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">
          <DialogHeader>
            <DialogTitle>Invite Team Members</DialogTitle>
            <DialogDescription className="text-gray-600 dark:text-gray-400">
              Send invitations to new team members. They'll receive an email to join your organization.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="emails">Email Addresses</Label>
              <Textarea
                id="emails"
                placeholder="Enter email addresses separated by commas..."
                value={inviteEmails}
                onChange={(e) => setInviteEmails(e.target.value)}
                className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
                rows={3}
              />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Example: john@company.com, jane@company.com
              </p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="role">Default Role</Label>
              <Select value={inviteRole} onValueChange={setInviteRole}>
                <SelectTrigger className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-200 dark:border-gray-700">
                  <SelectItem value="USER">Member</SelectItem>
                  <SelectItem value="MANAGER">Manager</SelectItem>
                  {userRole === 'OWNER' || userRole === 'SUPER_ADMIN' ? (
                    <SelectItem value="ADMIN">Admin</SelectItem>
                  ) : null}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowInviteModal(false)}
              className="bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              Cancel
            </Button>
            <Button
              onClick={handleInviteMember}
              className="bg-blue-600 text-white hover:bg-blue-700"
            >
              Send Invitations
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Upload Modal */}
      <Dialog open={showBulkUploadModal} onOpenChange={setShowBulkUploadModal}>
        <DialogContent className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">
          <DialogHeader>
            <DialogTitle>Bulk Upload Members</DialogTitle>
            <DialogDescription className="text-gray-600 dark:text-gray-400">
              Upload a CSV file with member information to add multiple members at once.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>CSV Format</Label>
              <div className="bg-gray-800 rounded-lg p-3 text-sm font-mono text-gray-700 dark:text-gray-300">
                email,name,role,department<br />
                john@company.com,John Smith,USER,Engineering<br />
                jane@company.com,Jane Doe,MANAGER,Product
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="csv-file">Choose CSV File</Label>
              <Input
                id="csv-file"
                type="file"
                accept=".csv"
                ref={fileInputRef}
                className="bg-gray-800 border-gray-200 dark:border-gray-700 text-white file:bg-gray-700 file:text-gray-300 file:border-0"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowBulkUploadModal(false)}
              className="bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-300 hover:bg-gray-700"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                const file = fileInputRef.current?.files?.[0]
                if (file) {
                  handleBulkUpload(file)
                }
              }}
              className="bg-blue-600 text-white hover:bg-blue-700"
            >
              Upload & Process
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Invitation Confirmation Dialog */}
      <Dialog open={showCancelConfirm} onOpenChange={setShowCancelConfirm}>
        <DialogContent className="sm:max-w-md bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">Cancel Invitation</DialogTitle>
            <DialogDescription className="text-gray-600 dark:text-gray-400">
              Are you sure you want to cancel the invitation for <strong className="text-gray-900 dark:text-white">{pendingCancelEmail}</strong>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowCancelConfirm(false)
                setPendingCancelId(null)
                setPendingCancelEmail('')
              }}
              className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Keep Invitation
            </Button>
            <Button
              onClick={handleCancelInvitation}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Cancel Invitation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <MemberLimitsModal
        isOpen={limitsModalOpen}
        onClose={() => setLimitsModalOpen(false)}
        memberId={selectedMemberForLimits?.id || null}
        memberName={selectedMemberForLimits?.name || 'Member'}
      />

      <MemberRolesModal
        isOpen={rolesModalOpen}
        onClose={() => setRolesModalOpen(false)}
        memberId={selectedMemberForRoles?.id || null}
        memberName={selectedMemberForRoles?.name || 'Member'}
        currentRoles={selectedMemberForRoles?.roles || []}
        onSuccess={fetchMembers}
      />
    </div >
  )
}