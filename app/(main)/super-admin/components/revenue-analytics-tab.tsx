'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  DollarSign, TrendingUp, Users, Building2, ArrowUpRight,
  ArrowDownRight, Activity, Percent, Calendar, ChevronUp,
  ChevronDown, Minus
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  LineChart, Line, PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

interface RevenueData {
  mrr: number
  arr: number
  totalOrgs: number
  activeOrgs: number
  totalUsers: number
  avgRevenuePerOrg: number
  avgRevenuePerUser: number
  mrrGrowth: number
  newOrgsThisMonth: number
  churnedOrgsThisMonth: number
  churnRate: number
  netGrowth: number
  tierDistribution: Array<{
    tier: string
    count: number
    percentage: number
    mrr: number
  }>
  mrrTrend: Array<{
    month: string
    mrr: number
    orgs: number
  }>
  topOrganizations: Array<{
    id: string
    name: string
    domain: string
    subscription: string
    monthlySpend: number
    users: number
    estimatedRevenue: number
  }>
  recentChanges: Array<{
    organizationName: string
    organizationDomain: string
    fromTier: string | null
    toTier: string
    changeType: string
    changeDate: string
    changedBy: string | null
  }>
}

const TIER_COLORS = {
  FREE: '#6b7280',
  STARTER: '#10b981',
  GROWTH: '#3b82f6',
  SCALE: '#8b5cf6',
  ENTERPRISE: '#f59e0b'
}

export default function RevenueAnalyticsTab() {
  const [data, setData] = useState<RevenueData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchRevenueData()
  }, [])

  const fetchRevenueData = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/super-admin/analytics/revenue')
      if (!res.ok) throw new Error('Failed to fetch revenue data')
      const revenueData = await res.json()
      setData(revenueData)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Activity className="w-12 h-12 text-indigo-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading revenue analytics...</p>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-6">
        <p className="text-red-400">Error loading revenue data: {error}</p>
      </div>
    )
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const formatPercentage = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`
  }

  const getChangeIcon = (value: number) => {
    if (value > 0) return <ArrowUpRight className="w-4 h-4" />
    if (value < 0) return <ArrowDownRight className="w-4 h-4" />
    return <Minus className="w-4 h-4" />
  }

  const getChangeColor = (value: number) => {
    if (value > 0) return 'text-green-400'
    if (value < 0) return 'text-red-400'
    return 'text-gray-400'
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* MRR Card */}
        <Card className="bg-gray-900/50 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-400">Monthly Recurring Revenue</p>
              <DollarSign className="w-5 h-5 text-green-400" />
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold text-white">{formatCurrency(data.mrr)}</p>
              <div className={`flex items-center gap-1 text-sm ${getChangeColor(data.mrrGrowth)}`}>
                {getChangeIcon(data.mrrGrowth)}
                <span>{formatPercentage(data.mrrGrowth)} vs last month</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ARR Card */}
        <Card className="bg-gray-900/50 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-400">Annual Recurring Revenue</p>
              <TrendingUp className="w-5 h-5 text-blue-400" />
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold text-white">{formatCurrency(data.arr)}</p>
              <p className="text-sm text-gray-500">MRR × 12</p>
            </div>
          </CardContent>
        </Card>

        {/* Active Organizations */}
        <Card className="bg-gray-900/50 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-400">Active Organizations</p>
              <Building2 className="w-5 h-5 text-purple-400" />
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold text-white">{data.activeOrgs}</p>
              <p className="text-sm text-gray-500">of {data.totalOrgs} total</p>
            </div>
          </CardContent>
        </Card>

        {/* ARPU Card */}
        <Card className="bg-gray-900/50 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-400">Avg Revenue Per Org</p>
              <Activity className="w-5 h-5 text-yellow-400" />
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold text-white">{formatCurrency(data.avgRevenuePerOrg)}</p>
              <p className="text-sm text-gray-500">{formatCurrency(data.avgRevenuePerUser)}/user</p>
            </div>
          </CardContent>
        </Card>

        {/* Churn Rate */}
        <Card className="bg-gray-900/50 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-400">Churn Rate</p>
              <Percent className="w-5 h-5 text-red-400" />
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold text-white">{data.churnRate.toFixed(1)}%</p>
              <p className="text-sm text-gray-500">{data.churnedOrgsThisMonth} churned</p>
            </div>
          </CardContent>
        </Card>

        {/* New Organizations */}
        <Card className="bg-gray-900/50 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-400">New This Month</p>
              <ChevronUp className="w-5 h-5 text-green-400" />
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold text-white">{data.newOrgsThisMonth}</p>
              <p className="text-sm text-gray-500">Net: +{data.netGrowth}</p>
            </div>
          </CardContent>
        </Card>

        {/* Total Users */}
        <Card className="bg-gray-900/50 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-400">Total Users</p>
              <Users className="w-5 h-5 text-indigo-400" />
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold text-white">{data.totalUsers}</p>
              <p className="text-sm text-gray-500">Across all orgs</p>
            </div>
          </CardContent>
        </Card>

        {/* Avg Org Size */}
        <Card className="bg-gray-900/50 border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-400">Avg Org Size</p>
              <Calendar className="w-5 h-5 text-pink-400" />
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold text-white">
                {(data.totalUsers / data.activeOrgs).toFixed(1)}
              </p>
              <p className="text-sm text-gray-500">users per org</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* MRR Trend Chart */}
        <Card className="bg-gray-900/50 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">MRR Trend (Last 12 Months)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data.mrrTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis
                  dataKey="month"
                  stroke="#9ca3af"
                  style={{ fontSize: '12px' }}
                />
                <YAxis
                  stroke="#9ca3af"
                  style={{ fontSize: '12px' }}
                  tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                  formatter={(value: any) => [formatCurrency(value), 'MRR']}
                />
                <Line
                  type="monotone"
                  dataKey="mrr"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Subscription Distribution */}
        <Card className="bg-gray-900/50 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">Subscription Tier Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={data.tierDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.tier}: ${entry.count}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {data.tierDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={TIER_COLORS[entry.tier as keyof typeof TIER_COLORS]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                  formatter={(value: any, name, props) => [
                    `${value} orgs (${props.payload.percentage.toFixed(1)}%)`,
                    props.payload.tier
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Tier Legend with Revenue */}
            <div className="mt-4 space-y-2">
              {data.tierDistribution.map(tier => (
                <div key={tier.tier} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: TIER_COLORS[tier.tier as keyof typeof TIER_COLORS] }}
                    />
                    <span className="text-gray-300">{tier.tier}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-gray-400">{tier.count} orgs</span>
                    <span className="text-white font-medium">{formatCurrency(tier.mrr)}/mo</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Organizations Table */}
      <Card className="bg-gray-900/50 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">Top Revenue Organizations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left p-3 text-sm font-medium text-gray-400">Organization</th>
                  <th className="text-left p-3 text-sm font-medium text-gray-400">Domain</th>
                  <th className="text-left p-3 text-sm font-medium text-gray-400">Tier</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-400">Users</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-400">AI Spend</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-400">Subscription</th>
                </tr>
              </thead>
              <tbody>
                {data.topOrganizations.map((org, index) => (
                  <tr key={org.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500 text-sm">#{index + 1}</span>
                        <span className="text-white font-medium">{org.name}</span>
                      </div>
                    </td>
                    <td className="p-3 text-gray-400 text-sm">{org.domain}</td>
                    <td className="p-3">
                      <Badge
                        style={{
                          backgroundColor: `${TIER_COLORS[org.subscription as keyof typeof TIER_COLORS]}20`,
                          color: TIER_COLORS[org.subscription as keyof typeof TIER_COLORS],
                          borderColor: `${TIER_COLORS[org.subscription as keyof typeof TIER_COLORS]}40`
                        }}
                        className="border"
                      >
                        {org.subscription}
                      </Badge>
                    </td>
                    <td className="p-3 text-right text-gray-300">{org.users}</td>
                    <td className="p-3 text-right text-gray-300">
                      {formatCurrency(org.monthlySpend)}
                    </td>
                    <td className="p-3 text-right">
                      <span className="text-green-400 font-medium">
                        {formatCurrency(org.estimatedRevenue)}
                      </span>
                      <span className="text-gray-500 text-sm">/mo</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Recent Subscription Changes */}
      <Card className="bg-gray-900/50 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">Recent Subscription Changes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.recentChanges.length > 0 ? (
              data.recentChanges.map((change, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg border border-gray-700"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`p-2 rounded-lg ${
                        change.changeType === 'upgrade'
                          ? 'bg-green-500/20 text-green-400'
                          : change.changeType === 'downgrade'
                          ? 'bg-red-500/20 text-red-400'
                          : 'bg-blue-500/20 text-blue-400'
                      }`}
                    >
                      {change.changeType === 'upgrade' ? (
                        <ChevronUp className="w-5 h-5" />
                      ) : change.changeType === 'downgrade' ? (
                        <ChevronDown className="w-5 h-5" />
                      ) : (
                        <Activity className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <p className="text-white font-medium">{change.organizationName}</p>
                      <p className="text-sm text-gray-400">{change.organizationDomain}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-sm text-gray-400">Change</p>
                      <div className="flex items-center gap-2">
                        {change.fromTier && (
                          <>
                            <span className="text-gray-500">{change.fromTier}</span>
                            <span className="text-gray-600">→</span>
                          </>
                        )}
                        <span className="text-white font-medium">{change.toTier}</span>
                      </div>
                    </div>
                    <div className="text-right min-w-[100px]">
                      <p className="text-sm text-gray-400">Date</p>
                      <p className="text-white text-sm">
                        {new Date(change.changeDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-center py-8">No recent subscription changes</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
