'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Filter, UserCog, Mail, Building2, Calendar, Activity, Key, Trash2, Edit, X, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react'

interface User {
  id: string
  email: string
  name: string | null
  image: string | null
  role: string
  company: string | null
  jobTitle: string | null
  createdAt: string
  lastActiveAt: string | null
  isSuperAdmin: boolean
  organization: {
    id: string
    name: string
    domain: string | null
    subscription: string
  } | null
  stats: {
    apiKeysCount: number
    totalUsageLogs: number
    aiCostThisMonth: number
    aiRequestsThisMonth: number
    tokensThisMonth: number
  }
}

interface UserDetails extends Omit<User, 'stats'> {
  apiKeys: Array<{
    id: string
    provider: string
    name: string | null
    isActive: boolean
    createdAt: string
    lastUsedAt: string | null
  }>
  stats: {
    totalApiKeys: number
    totalUsageLogs: number
    totalThreads: number
    totalMessages: number
    last30Days: {
      totalCost: number
      totalTokens: number
      promptTokens: number
      completionTokens: number
      totalRequests: number
    }
    byProvider: Array<{
      provider: string
      cost: number
      tokens: number
      requests: number
    }>
  }
  recentActivity: Array<{
    id: string
    provider: string
    model: string
    cost: number
    totalTokens: number
    timestamp: string
  }>
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export default function UserManagementTab() {
  const [users, setUsers] = useState<User[]>([])
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 0
  })
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('')
  const [selectedUser, setSelectedUser] = useState<UserDetails | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null)
  const [showEditRole, setShowEditRole] = useState<User | UserDetails | null>(null)
  const [newRole, setNewRole] = useState('')

  // Load users
  const loadUsers = useCallback(async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString()
      })

      if (searchQuery) params.append('search', searchQuery)
      if (roleFilter) params.append('role', roleFilter)

      const res = await fetch(`/api/super-admin/users?${params}`)
      if (!res.ok) throw new Error('Failed to load users')

      const data = await res.json()
      setUsers(data.users)
      setPagination(data.pagination)
    } catch (error) {
      console.error('Failed to load users:', error)
    } finally {
      setLoading(false)
    }
  }, [pagination.page, pagination.limit, searchQuery, roleFilter])

  // Load user details
  const loadUserDetails = async (userId: string) => {
    try {
      const res = await fetch(`/api/super-admin/users/${userId}`)
      if (!res.ok) throw new Error('Failed to load user details')

      const data = await res.json()
      setSelectedUser(data)
    } catch (error) {
      console.error('Failed to load user details:', error)
    }
  }

  // Update user role
  const updateUserRole = async (userId: string, role: string) => {
    try {
      const res = await fetch(`/api/super-admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role })
      })

      if (!res.ok) throw new Error('Failed to update role')

      // Reload users
      await loadUsers()
      setShowEditRole(null)
    } catch (error) {
      console.error('Failed to update role:', error)
      alert('Failed to update user role')
    }
  }

  // Delete user
  const deleteUser = async (userId: string) => {
    try {
      const res = await fetch(`/api/super-admin/users/${userId}`, {
        method: 'DELETE'
      })

      if (!res.ok) throw new Error('Failed to delete user')

      // Reload users
      await loadUsers()
      setShowDeleteConfirm(null)
      if (selectedUser?.id === userId) {
        setSelectedUser(null)
      }
    } catch (error) {
      console.error('Failed to delete user:', error)
      alert('Failed to delete user')
    }
  }

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  const formatDate = (date: string | null) => {
    if (!date) return 'Never'
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount)
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num)
  }

  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, string> = {
      'SUPER_ADMIN': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      'ADMIN': 'bg-red-500/20 text-red-400 border-red-500/30',
      'MANAGER': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      'MEMBER': 'bg-green-500/20 text-green-400 border-green-500/30',
      'VIEWER': 'bg-gray-500/20 text-gray-400 border-gray-500/30'
    }
    return colors[role] || 'bg-gray-500/20 text-gray-400 border-gray-500/30'
  }

  const getProviderColor = (provider: string) => {
    const colors: Record<string, string> = {
      'openai': 'text-green-400',
      'anthropic': 'text-orange-400',
      'google': 'text-blue-400',
      'grok': 'text-purple-400',
      'perplexity': 'text-cyan-400',
      'cohere': 'text-pink-400',
      'mistral': 'text-yellow-400'
    }
    return colors[provider.toLowerCase()] || 'text-gray-400'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">User Management</h2>
          <p className="text-sm text-gray-400 mt-1">
            Manage all users across organizations
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-white">{formatNumber(pagination.total)}</div>
          <div className="text-sm text-gray-400">Total Users</div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 p-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by email or name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
              />
            </div>
          </div>

          {/* Role Filter */}
          <div className="w-full md:w-48">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-800/50 border border-gray-600 rounded-lg text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
            >
              <option value="">All Roles</option>
              <option value="SUPER_ADMIN">Super Admin</option>
              <option value="ADMIN">Admin</option>
              <option value="MANAGER">Manager</option>
              <option value="MEMBER">Member</option>
              <option value="VIEWER">Viewer</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-400">User</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-400">Organization</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-400">Role</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-400">Last Active</th>
                <th className="text-right px-6 py-4 text-sm font-semibold text-gray-400">AI Cost (Month)</th>
                <th className="text-right px-6 py-4 text-sm font-semibold text-gray-400">Requests</th>
                <th className="text-center px-6 py-4 text-sm font-semibold text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                    Loading users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                    No users found
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-gray-800 hover:bg-gray-800/30 transition-colors cursor-pointer"
                    onClick={() => loadUserDetails(user.id)}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {user.image ? (
                          <img src={user.image} alt="" className="w-10 h-10 rounded-full" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                            <span className="text-white font-semibold text-sm">
                              {user.name?.charAt(0) || user.email.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <div>
                          <div className="font-medium text-white">{user.name || 'Unnamed User'}</div>
                          <div className="text-sm text-gray-400">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {user.organization ? (
                        <div>
                          <div className="font-medium text-white">{user.organization.name}</div>
                          <div className="text-sm text-gray-400">{user.organization.subscription}</div>
                        </div>
                      ) : (
                        <span className="text-gray-500">No organization</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${getRoleBadgeColor(user.role)}`}>
                        {user.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {formatDate(user.lastActiveAt)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-indigo-400 font-medium">
                        {formatCurrency(user.stats.aiCostThisMonth)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-gray-400">
                      {formatNumber(user.stats.aiRequestsThisMonth)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            setShowEditRole(user)
                            setNewRole(user.role)
                          }}
                          className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                          title="Edit Role"
                        >
                          <Edit className="w-4 h-4 text-gray-400" />
                        </button>
                        {!user.isSuperAdmin && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              setShowDeleteConfirm(user.id)
                            }}
                            className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
                            title="Delete User"
                          >
                            <Trash2 className="w-4 h-4 text-red-400" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="border-t border-gray-700 px-6 py-4 flex items-center justify-between">
            <div className="text-sm text-gray-400">
              Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} users
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={pagination.page === 1}
                className="p-2 rounded-lg bg-gray-800 border border-gray-700 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-gray-400" />
              </button>
              <div className="text-sm text-gray-400">
                Page {pagination.page} of {pagination.totalPages}
              </div>
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={pagination.page === pagination.totalPages}
                className="p-2 rounded-lg bg-gray-800 border border-gray-700 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* User Details Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-4xl h-[85vh] flex flex-col bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 shadow-2xl">
            {/* Modal Header */}
            <div className="border-b border-gray-700 p-6 flex-shrink-0">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  {selectedUser.image ? (
                    <img src={selectedUser.image} alt="" className="w-16 h-16 rounded-full" />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                      <span className="text-white font-bold text-xl">
                        {selectedUser.name?.charAt(0) || selectedUser.email.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div>
                    <h2 className="text-xl font-semibold text-white">{selectedUser.name || 'Unnamed User'}</h2>
                    <p className="text-gray-400">{selectedUser.email}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${getRoleBadgeColor(selectedUser.role)}`}>
                        {selectedUser.role.replace('_', ' ')}
                      </span>
                      {selectedUser.isSuperAdmin && (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-purple-500/20 text-purple-400 border border-purple-500/30">
                          Super Admin
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedUser(null)}
                  className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Stats Overview */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
                  <div className="text-sm text-gray-400">Total Cost (30d)</div>
                  <div className="text-2xl font-bold text-indigo-400 mt-1">
                    {formatCurrency(selectedUser.stats.last30Days.totalCost)}
                  </div>
                </div>
                <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
                  <div className="text-sm text-gray-400">Requests (30d)</div>
                  <div className="text-2xl font-bold text-green-400 mt-1">
                    {formatNumber(selectedUser.stats.last30Days.totalRequests)}
                  </div>
                </div>
                <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
                  <div className="text-sm text-gray-400">API Keys</div>
                  <div className="text-2xl font-bold text-blue-400 mt-1">
                    {selectedUser.stats.totalApiKeys}
                  </div>
                </div>
                <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
                  <div className="text-sm text-gray-400">Threads</div>
                  <div className="text-2xl font-bold text-purple-400 mt-1">
                    {formatNumber(selectedUser.stats.totalThreads)}
                  </div>
                </div>
              </div>

              {/* Organization Info */}
              {selectedUser.organization && (
                <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Building2 className="w-5 h-5" />
                    Organization
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-gray-400">Name</div>
                      <div className="text-white font-medium">{selectedUser.organization.name}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-400">Subscription</div>
                      <div className="text-white font-medium">{selectedUser.organization.subscription}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* API Keys */}
              <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Key className="w-5 h-5" />
                  API Keys ({selectedUser.apiKeys.length})
                </h3>
                {selectedUser.apiKeys.length === 0 ? (
                  <p className="text-gray-400 text-sm">No API keys configured</p>
                ) : (
                  <div className="space-y-3">
                    {selectedUser.apiKeys.map((key) => (
                      <div key={key.id} className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${key.isActive ? 'bg-green-400' : 'bg-red-400'}`} />
                          <div>
                            <div className="font-medium text-white capitalize">{key.provider}</div>
                            <div className="text-sm text-gray-400">{key.name || 'Unnamed Key'}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-400">Last Used</div>
                          <div className="text-sm text-white">{formatDate(key.lastUsedAt)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Usage by Provider */}
              {selectedUser.stats.byProvider.length > 0 && (
                <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
                  <h3 className="text-lg font-semibold text-white mb-4">Usage by Provider (30 days)</h3>
                  <div className="space-y-3">
                    {selectedUser.stats.byProvider.map((provider) => (
                      <div key={provider.provider} className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className={`font-medium capitalize ${getProviderColor(provider.provider)}`}>
                            {provider.provider}
                          </div>
                        </div>
                        <div className="flex items-center gap-6 text-sm">
                          <div>
                            <span className="text-gray-400">Cost: </span>
                            <span className="text-white font-medium">{formatCurrency(provider.cost)}</span>
                          </div>
                          <div>
                            <span className="text-gray-400">Requests: </span>
                            <span className="text-white font-medium">{formatNumber(provider.requests)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Activity */}
              {selectedUser.recentActivity.length > 0 && (
                <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Recent Activity
                  </h3>
                  <div className="space-y-2">
                    {selectedUser.recentActivity.map((activity) => (
                      <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg text-sm">
                        <div className="flex items-center gap-3">
                          <div className={`capitalize ${getProviderColor(activity.provider)}`}>
                            {activity.provider}
                          </div>
                          <div className="text-gray-400">{activity.model}</div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-gray-400">
                            {formatNumber(activity.totalTokens)} tokens
                          </div>
                          <div className="text-white font-medium">
                            {formatCurrency(activity.cost)}
                          </div>
                          <div className="text-gray-400 w-24 text-right">
                            {formatDate(activity.timestamp)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setShowEditRole(selectedUser)
                    setNewRole(selectedUser.role)
                  }}
                  className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
                >
                  Edit Role
                </button>
                {!selectedUser.isSuperAdmin && (
                  <button
                    onClick={() => setShowDeleteConfirm(selectedUser.id)}
                    className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
                  >
                    Delete User
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Role Modal */}
      {showEditRole && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 shadow-2xl p-6">
            <h3 className="text-xl font-semibold text-white mb-4">Edit User Role</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">User</label>
                <div className="text-white font-medium">{showEditRole.email}</div>
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Select New Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-800/50 border border-gray-600 rounded-lg text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                >
                  <option value="ADMIN">Admin</option>
                  <option value="MANAGER">Manager</option>
                  <option value="MEMBER">Member</option>
                  <option value="VIEWER">Viewer</option>
                </select>
              </div>
              <div className="flex items-center gap-3 pt-4">
                <button
                  onClick={() => setShowEditRole(null)}
                  className="flex-1 px-4 py-2.5 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => updateUserRole(showEditRole.id, newRole)}
                  className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
                >
                  Update Role
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 shadow-2xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-400" />
              </div>
              <h3 className="text-xl font-semibold text-white">Delete User</h3>
            </div>
            <p className="text-gray-400 mb-6">
              Are you sure you want to delete this user? This action cannot be undone and will remove all associated data.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 px-4 py-2.5 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteUser(showDeleteConfirm)}
                className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
              >
                Delete User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
