'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { AlertTriangle, Bell, Settings, BarChart3, Shield, FileText, AlertCircle, TrendingUp, Activity, X, Loader2, Users, Building2, Zap } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from '@/components/ui/use-toast'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface AlertRule {
  id: string
  name: string
  type: 'cost' | 'usage' | 'anomaly' | 'quota' | 'security' | 'compliance'
  severity: 'low' | 'medium' | 'high' | 'critical'
  status: 'active' | 'paused' | 'triggered'
  threshold: number
  condition: 'exceeds' | 'below' | 'equals' | 'change_percent'
  timeframe: 'hourly' | 'daily' | 'weekly' | 'monthly'
  description: string
  channels: string[]
  lastTriggered?: Date
  triggerCount: number
  createdAt: Date
}

interface ActiveAlert {
  id: string
  ruleId: string
  ruleName: string
  type: 'cost' | 'usage' | 'anomaly' | 'quota' | 'security' | 'compliance'
  severity: 'low' | 'medium' | 'high' | 'critical'
  message: string
  currentValue: number
  threshold: number
  triggeredAt: Date
  acknowledged: boolean
  acknowledgedBy?: string
  escalated: boolean
}

export default function AlertsPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState('active')
  const [alertRules, setAlertRules] = useState<AlertRule[]>([])
  const [activeAlerts, setActiveAlerts] = useState<ActiveAlert[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [isCreating, setIsCreating] = useState(false)

  // Form state for creating alert rules
  const [newRule, setNewRule] = useState({
    name: '',
    type: 'cost' as 'cost' | 'usage' | 'anomaly' | 'quota' | 'security' | 'compliance',
    severity: 'medium' as 'low' | 'medium' | 'high' | 'critical',
    threshold: 100,
    condition: 'exceeds' as 'exceeds' | 'below' | 'equals' | 'change_percent',
    timeframe: 'daily' as 'hourly' | 'daily' | 'weekly' | 'monthly',
    description: '',
    channels: ['email'] as string[]
  })

  useEffect(() => {
    const tab = searchParams.get('tab')
    if (tab && ['active', 'rules', 'history', 'settings'].includes(tab)) {
      setActiveTab(tab)
    }
  }, [searchParams])

  useEffect(() => {
    fetchAlertsData()
  }, [session])

  const fetchAlertsData = async () => {
    try {
      const [rulesRes, alertsRes] = await Promise.all([
        fetch('/api/alerts/rules'),
        fetch('/api/alerts/active')
      ])

      if (rulesRes.ok) {
        const rules = await rulesRes.json()
        setAlertRules(rules)
      }

      if (alertsRes.ok) {
        const alerts = await alertsRes.json()
        setActiveAlerts(alerts)
      }
    } catch (error) {
      console.error('Failed to fetch alerts data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleTabChange = (value: string) => {
    setActiveTab(value)
    router.push(`/alerts?tab=${value}`)
  }

  const handleAcknowledgeAlert = async (alertId: string) => {
    try {
      const response = await fetch('/api/alerts/active', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alertId, action: 'acknowledge' })
      })

      if (response.ok) {
        await fetchAlertsData()
        toast({
          title: 'Success',
          description: 'Alert acknowledged successfully'
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to acknowledge alert',
        variant: 'destructive'
      })
    }
  }

  const handleCreateRule = async () => {
    if (!newRule.name.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a rule name',
        variant: 'destructive'
      })
      return
    }

    try {
      setIsCreating(true)
      const response = await fetch('/api/alerts/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRule)
      })

      if (response.ok) {
        const createdRule = await response.json()
        await fetchAlertsData()
        setShowCreateModal(false)
        setNewRule({
          name: '',
          type: 'cost',
          severity: 'medium',
          threshold: 100,
          condition: 'exceeds',
          timeframe: 'daily',
          description: '',
          channels: ['email']
        })
        toast({
          title: 'Success',
          description: `Alert rule "${createdRule.name}" created successfully`
        })
        // Switch to rules tab to see the new rule
        handleTabChange('rules')
      } else {
        const error = await response.json()
        toast({
          title: 'Error',
          description: error.error || 'Failed to create alert rule',
          variant: 'destructive'
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create alert rule',
        variant: 'destructive'
      })
    } finally {
      setIsCreating(false)
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500/20 text-red-400 border-red-500/30'
      case 'high': return 'bg-orange-500/20 text-orange-400 border-orange-500/30'
      case 'medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
      case 'low': return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
      default: return 'bg-gray-700 text-gray-300'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'cost': return <BarChart3 className="w-4 h-4" />
      case 'usage': return <Activity className="w-4 h-4" />
      case 'anomaly': return <AlertTriangle className="w-4 h-4" />
      case 'quota': return <TrendingUp className="w-4 h-4" />
      case 'security': return <Shield className="w-4 h-4" />
      case 'compliance': return <FileText className="w-4 h-4" />
      default: return <Bell className="w-4 h-4" />
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-black relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/20 via-black to-purple-900/20" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-pulse delay-1000" />
        </div>
        <div className="relative z-10 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-400 mx-auto mb-4"></div>
                <p className="text-gray-400">Loading alerts...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black relative overflow-hidden">
      {/* Background - EXACTLY like dashboard */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/20 via-black to-purple-900/20" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-pulse delay-1000" />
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
                  <div className="p-2 bg-red-500/20 rounded-lg">
                    <AlertCircle className="w-6 h-6 text-red-400" />
                  </div>
                  <h1 className="text-3xl font-bold text-white">Alerts & Monitoring</h1>
                </div>
                <p className="text-gray-400">Monitor and respond to important events</p>
              </div>
              <Button
                onClick={() => setShowCreateModal(true)}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                <Bell className="w-4 h-4 mr-2" />
                Create Alert Rule
              </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border-gray-700">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400">Active Alerts</p>
                      <p className="text-2xl font-bold text-red-400">
                        {activeAlerts.filter(a => !a.acknowledged).length}
                      </p>
                    </div>
                    <AlertCircle className="w-8 h-8 text-red-400/20" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border-gray-700">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400">Alert Rules</p>
                      <p className="text-2xl font-bold text-blue-400">{alertRules.length}</p>
                    </div>
                    <FileText className="w-8 h-8 text-blue-400/20" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border-gray-700">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400">Critical</p>
                      <p className="text-2xl font-bold text-orange-400">
                        {activeAlerts.filter(a => a.severity === 'critical').length}
                      </p>
                    </div>
                    <AlertTriangle className="w-8 h-8 text-orange-400/20" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border-gray-700">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400">Escalated</p>
                      <p className="text-2xl font-bold text-purple-400">
                        {activeAlerts.filter(a => a.escalated).length}
                      </p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-purple-400/20" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.div>

          {/* Quick Alert Templates */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8"
          >
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400" />
              Quick Add Alerts
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* $100 per User */}
              <button
                onClick={() => {
                  setNewRule({
                    name: '$100 Usage Limit per User',
                    type: 'cost',
                    severity: 'high',
                    threshold: 100,
                    condition: 'exceeds',
                    timeframe: 'monthly',
                    description: 'Alert when any user exceeds $100 in AI usage per month',
                    channels: ['email', 'in_app']
                  })
                  setShowCreateModal(true)
                }}
                className="p-4 bg-gradient-to-br from-blue-500/20 to-indigo-500/20 rounded-xl border border-blue-500/30 hover:border-blue-400/50 transition-all text-left group"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-blue-500/20 rounded-lg">
                    <Users className="w-5 h-5 text-blue-400" />
                  </div>
                  <span className="text-lg font-bold text-white">$100</span>
                </div>
                <p className="text-sm text-gray-300">Usage per User</p>
                <p className="text-xs text-gray-500 mt-1">Monthly limit per user</p>
              </button>

              {/* $500 per Department */}
              <button
                onClick={() => {
                  setNewRule({
                    name: '$500 Usage Limit per Department',
                    type: 'cost',
                    severity: 'high',
                    threshold: 500,
                    condition: 'exceeds',
                    timeframe: 'monthly',
                    description: 'Alert when any department exceeds $500 in AI usage per month',
                    channels: ['email', 'in_app']
                  })
                  setShowCreateModal(true)
                }}
                className="p-4 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl border border-purple-500/30 hover:border-purple-400/50 transition-all text-left group"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-purple-500/20 rounded-lg">
                    <Building2 className="w-5 h-5 text-purple-400" />
                  </div>
                  <span className="text-lg font-bold text-white">$500</span>
                </div>
                <p className="text-sm text-gray-300">Usage per Department</p>
                <p className="text-xs text-gray-500 mt-1">Monthly limit per team</p>
              </button>

              {/* Daily Spend Limit $50 */}
              <button
                onClick={() => {
                  setNewRule({
                    name: 'Daily Spend Limit $50',
                    type: 'cost',
                    severity: 'medium',
                    threshold: 50,
                    condition: 'exceeds',
                    timeframe: 'daily',
                    description: 'Alert when daily organization spend exceeds $50',
                    channels: ['email']
                  })
                  setShowCreateModal(true)
                }}
                className="p-4 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl border border-green-500/30 hover:border-green-400/50 transition-all text-left group"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-green-500/20 rounded-lg">
                    <BarChart3 className="w-5 h-5 text-green-400" />
                  </div>
                  <span className="text-lg font-bold text-white">$50</span>
                </div>
                <p className="text-sm text-gray-300">Daily Spend Limit</p>
                <p className="text-xs text-gray-500 mt-1">Organization-wide</p>
              </button>

              {/* Usage Spike 50% */}
              <button
                onClick={() => {
                  setNewRule({
                    name: 'Usage Spike Detection',
                    type: 'anomaly',
                    severity: 'critical',
                    threshold: 50,
                    condition: 'change_percent',
                    timeframe: 'hourly',
                    description: 'Alert when usage spikes by 50% compared to average',
                    channels: ['email', 'in_app', 'slack']
                  })
                  setShowCreateModal(true)
                }}
                className="p-4 bg-gradient-to-br from-orange-500/20 to-red-500/20 rounded-xl border border-orange-500/30 hover:border-orange-400/50 transition-all text-left group"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-orange-500/20 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-orange-400" />
                  </div>
                  <span className="text-lg font-bold text-white">50%</span>
                </div>
                <p className="text-sm text-gray-300">Usage Spike Alert</p>
                <p className="text-xs text-gray-500 mt-1">Anomaly detection</p>
              </button>
            </div>
          </motion.div>

          {/* Tabs - URL-based like dashboard */}
          <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
            <TabsList className="bg-gray-900/50 border border-gray-700">
              <TabsTrigger value="active" className="data-[state=active]:bg-indigo-600">
                <AlertCircle className="w-4 h-4 mr-2" />
                Active Alerts
              </TabsTrigger>
              <TabsTrigger value="rules" className="data-[state=active]:bg-indigo-600">
                <FileText className="w-4 h-4 mr-2" />
                Alert Rules
              </TabsTrigger>
              <TabsTrigger value="history" className="data-[state=active]:bg-indigo-600">
                <Activity className="w-4 h-4 mr-2" />
                History
              </TabsTrigger>
              <TabsTrigger value="settings" className="data-[state=active]:bg-indigo-600">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </TabsTrigger>
            </TabsList>

            <TabsContent value="active" className="space-y-4">
              <Card className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border-gray-700">
                <CardHeader>
                  <CardTitle className="text-white">Active Alerts</CardTitle>
                  <CardDescription className="text-gray-400">
                    Alerts requiring your attention
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {activeAlerts.map((alert) => (
                      <div
                        key={alert.id}
                        className={`p-4 rounded-lg border ${alert.acknowledged
                          ? 'bg-gray-800/30 border-gray-700'
                          : getSeverityColor(alert.severity)
                          }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            {getTypeIcon(alert.type)}
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold text-white">{alert.ruleName}</h3>
                                <Badge className={getSeverityColor(alert.severity)}>
                                  {alert.severity.toUpperCase()}
                                </Badge>
                                {alert.escalated && (
                                  <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                                    ESCALATED
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-gray-300">{alert.message}</p>
                              <p className="text-xs text-gray-500 mt-2">
                                Triggered: {new Date(alert.triggeredAt).toLocaleString()}
                                {alert.acknowledged && ` • Acknowledged by: ${alert.acknowledgedBy}`}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {!alert.acknowledged && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleAcknowledgeAlert(alert.id)}
                                className="border-gray-700 text-gray-300 hover:bg-gray-800"
                              >
                                Acknowledge
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-gray-700 text-gray-300 hover:bg-gray-800"
                            >
                              View Details
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}

                    {activeAlerts.length === 0 && (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                          <AlertCircle className="w-8 h-8 text-green-400" />
                        </div>
                        <p className="text-gray-400">No active alerts</p>
                        <p className="text-sm text-gray-500 mt-1">All systems operating normally</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="rules" className="space-y-4">
              <Card className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border-gray-700">
                <CardHeader>
                  <CardTitle className="text-white">Alert Rules</CardTitle>
                  <CardDescription className="text-gray-400">
                    Configure when and how you receive alerts
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {alertRules.map((rule) => (
                      <div
                        key={rule.id}
                        className="p-4 bg-gray-800/50 rounded-lg border border-gray-700"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {getTypeIcon(rule.type)}
                            <div>
                              <h3 className="font-semibold text-white">{rule.name}</h3>
                              <p className="text-sm text-gray-400">{rule.description}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getSeverityColor(rule.severity)}>
                              {rule.severity.toUpperCase()}
                            </Badge>
                            <Badge className={
                              rule.status === 'active'
                                ? 'bg-green-500/20 text-green-400 border-green-500/30'
                                : 'bg-gray-700 text-gray-400'
                            }>
                              {rule.status.toUpperCase()}
                            </Badge>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-gray-700 text-gray-300 hover:bg-gray-800"
                            >
                              Edit
                            </Button>
                          </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-gray-700 flex items-center justify-between text-sm text-gray-500">
                          <span>Triggered {rule.triggerCount} times</span>
                          {rule.lastTriggered && (
                            <span>Last: {new Date(rule.lastTriggered).toLocaleString()}</span>
                          )}
                        </div>
                      </div>
                    ))}

                    {alertRules.length === 0 && (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                          <FileText className="w-8 h-8 text-gray-600" />
                        </div>
                        <p className="text-gray-400">No alert rules configured</p>
                        <p className="text-sm text-gray-500 mt-1">Create your first alert rule to get started</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="history" className="space-y-4">
              <Card className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border-gray-700">
                <CardHeader>
                  <CardTitle className="text-white">Alert History</CardTitle>
                  <CardDescription className="text-gray-400">
                    View past alerts and resolutions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Activity className="w-8 h-8 text-gray-600" />
                    </div>
                    <p className="text-gray-400">No alert history available</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings" className="space-y-4">
              <Card className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border-gray-700">
                <CardHeader>
                  <CardTitle className="text-white">Alert Settings</CardTitle>
                  <CardDescription className="text-gray-400">
                    Configure global alert preferences
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div>
                      <Label className="text-gray-300">Notification Channels</Label>
                      <p className="text-sm text-gray-500 mb-3">Choose how you want to receive alerts</p>
                      <div className="space-y-2">
                        <label className="flex items-center gap-2">
                          <input type="checkbox" className="rounded" defaultChecked />
                          <span className="text-gray-300">Email notifications</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input type="checkbox" className="rounded" defaultChecked />
                          <span className="text-gray-300">In-app notifications</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input type="checkbox" className="rounded" />
                          <span className="text-gray-300">SMS notifications</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input type="checkbox" className="rounded" />
                          <span className="text-gray-300">Slack notifications</span>
                        </label>
                      </div>
                    </div>

                    <div>
                      <Label className="text-gray-300">Alert Grouping</Label>
                      <p className="text-sm text-gray-500 mb-3">Group similar alerts to reduce noise</p>
                      <Select defaultValue="5min">
                        <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1min">1 minute</SelectItem>
                          <SelectItem value="5min">5 minutes</SelectItem>
                          <SelectItem value="15min">15 minutes</SelectItem>
                          <SelectItem value="30min">30 minutes</SelectItem>
                          <SelectItem value="1hour">1 hour</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Button className="bg-indigo-600 hover:bg-indigo-700">
                      Save Settings
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Create Alert Rule Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="bg-gray-900 border-gray-700 text-white max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Bell className="w-5 h-5 text-indigo-400" />
              Create Alert Rule
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Set up automated alerts to monitor your AI usage and costs
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {/* Rule Name */}
            <div className="space-y-2">
              <Label className="text-gray-300">Rule Name *</Label>
              <Input
                placeholder="e.g., Daily Cost Limit Alert"
                value={newRule.name}
                onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
              />
            </div>

            {/* Alert Type */}
            <div className="space-y-2">
              <Label className="text-gray-300">Alert Type *</Label>
              <Select
                value={newRule.type}
                onValueChange={(value: any) => setNewRule({ ...newRule, type: value })}
              >
                <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="cost" className="text-gray-200">
                    <span className="flex items-center gap-2">
                      <BarChart3 className="w-4 h-4" /> Cost Alert
                    </span>
                  </SelectItem>
                  <SelectItem value="usage" className="text-gray-200">
                    <span className="flex items-center gap-2">
                      <Activity className="w-4 h-4" /> Usage Alert
                    </span>
                  </SelectItem>
                  <SelectItem value="anomaly" className="text-gray-200">
                    <span className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" /> Anomaly Detection
                    </span>
                  </SelectItem>
                  <SelectItem value="quota" className="text-gray-200">
                    <span className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" /> Quota Alert
                    </span>
                  </SelectItem>
                  <SelectItem value="security" className="text-gray-200">
                    <span className="flex items-center gap-2">
                      <Shield className="w-4 h-4" /> Security Alert
                    </span>
                  </SelectItem>
                  <SelectItem value="compliance" className="text-gray-200">
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4" /> Compliance Alert
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Severity */}
            <div className="space-y-2">
              <Label className="text-gray-300">Severity *</Label>
              <Select
                value={newRule.severity}
                onValueChange={(value: any) => setNewRule({ ...newRule, severity: value })}
              >
                <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="low" className="text-blue-400">Low</SelectItem>
                  <SelectItem value="medium" className="text-yellow-400">Medium</SelectItem>
                  <SelectItem value="high" className="text-orange-400">High</SelectItem>
                  <SelectItem value="critical" className="text-red-400">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Threshold and Condition */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-300">Condition *</Label>
                <Select
                  value={newRule.condition}
                  onValueChange={(value: any) => setNewRule({ ...newRule, condition: value })}
                >
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    <SelectItem value="exceeds" className="text-gray-200">Exceeds</SelectItem>
                    <SelectItem value="below" className="text-gray-200">Falls Below</SelectItem>
                    <SelectItem value="equals" className="text-gray-200">Equals</SelectItem>
                    <SelectItem value="change_percent" className="text-gray-200">Changes By %</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-gray-300">
                  Threshold * {newRule.type === 'cost' ? '($)' : newRule.condition === 'change_percent' ? '(%)' : ''}
                </Label>
                <Input
                  type="number"
                  placeholder="100"
                  value={newRule.threshold}
                  onChange={(e) => setNewRule({ ...newRule, threshold: parseFloat(e.target.value) || 0 })}
                  className="bg-gray-800 border-gray-700 text-white"
                />
              </div>
            </div>

            {/* Timeframe */}
            <div className="space-y-2">
              <Label className="text-gray-300">Timeframe *</Label>
              <Select
                value={newRule.timeframe}
                onValueChange={(value: any) => setNewRule({ ...newRule, timeframe: value })}
              >
                <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="hourly" className="text-gray-200">Hourly</SelectItem>
                  <SelectItem value="daily" className="text-gray-200">Daily</SelectItem>
                  <SelectItem value="weekly" className="text-gray-200">Weekly</SelectItem>
                  <SelectItem value="monthly" className="text-gray-200">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label className="text-gray-300">Description</Label>
              <Textarea
                placeholder="Describe what this alert monitors..."
                value={newRule.description}
                onChange={(e) => setNewRule({ ...newRule, description: e.target.value })}
                className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 min-h-[80px]"
              />
            </div>

            {/* Notification Channels */}
            <div className="space-y-2">
              <Label className="text-gray-300">Notification Channels</Label>
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="rounded bg-gray-700 border-gray-600"
                    checked={newRule.channels.includes('email')}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setNewRule({ ...newRule, channels: [...newRule.channels, 'email'] })
                      } else {
                        setNewRule({ ...newRule, channels: newRule.channels.filter(c => c !== 'email') })
                      }
                    }}
                  />
                  <span className="text-gray-300">Email</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="rounded bg-gray-700 border-gray-600"
                    checked={newRule.channels.includes('in_app')}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setNewRule({ ...newRule, channels: [...newRule.channels, 'in_app'] })
                      } else {
                        setNewRule({ ...newRule, channels: newRule.channels.filter(c => c !== 'in_app') })
                      }
                    }}
                  />
                  <span className="text-gray-300">In-App Notification</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="rounded bg-gray-700 border-gray-600"
                    checked={newRule.channels.includes('slack')}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setNewRule({ ...newRule, channels: [...newRule.channels, 'slack'] })
                      } else {
                        setNewRule({ ...newRule, channels: newRule.channels.filter(c => c !== 'slack') })
                      }
                    }}
                  />
                  <span className="text-gray-300">Slack</span>
                </label>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
              <Button
                variant="outline"
                onClick={() => setShowCreateModal(false)}
                className="border-gray-700 text-gray-300 hover:bg-gray-800"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateRule}
                disabled={isCreating || !newRule.name.trim()}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Bell className="w-4 h-4 mr-2" />
                    Create Alert Rule
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}