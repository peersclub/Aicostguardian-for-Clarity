'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useTheme } from 'next-themes'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import {
  Settings, Key, Shield, Users, Bell, Globe, Database,
  Activity, Lock, Unlock, Eye, EyeOff, Plus, Edit2,
  Trash2, Copy, Check, X, AlertTriangle, Info,
  ChevronRight, RefreshCw, Download, Upload, ExternalLink,
  CreditCard, Package, Zap, Brain, Code, Palette,
  Monitor, Smartphone, Mail, MessageSquare, Phone,
  Calendar, Clock, MapPin, Building, User, UserPlus,
  ShieldCheck, ShieldAlert, FileText, BarChart3,
  Layers, Terminal, Workflow, BookOpen, HelpCircle,
  Sun, Moon, ChevronDown, Search, Filter, Save,
  ArrowRight, ArrowLeft, LogOut, Sparkles, Crown,
  CheckCircle, XCircle, AlertCircle, Loader2,
  GitBranch, Github, Twitter, Linkedin, Hash
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@/components/ui/tabs'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/ui/tooltip'
import { Progress } from '@/components/ui/progress'
import { getAIProviderLogo } from '@/components/ui/ai-logos'
import InstalledIntegrationsPage from './integrations/page'

interface SettingsSection {
  id: string
  title: string
  description: string
  icon: any
  badge?: string
  badgeColor?: string
  href?: string
}

interface SettingsState {
  // General
  theme: string
  language: string
  timezone: string
  dateFormat: string
  currency: string

  // Notifications
  emailNotifications: boolean
  pushNotifications: boolean
  smsNotifications: boolean
  notificationFrequency: string
  digestTime: string

  // Security
  twoFactorAuth: boolean
  sessionTimeout: number
  ipWhitelist: string[]
  apiRateLimit: number

  // AI Settings
  defaultModel: string
  autoOptimize: boolean
  streamResponses: boolean
  saveHistory: boolean
  contextWindow: number
  temperature: number
  maxTokens: number

  // Billing
  billingEmail: string
  invoiceFrequency: string
  paymentMethod: string
  spendingLimit: number
  alertThreshold: number

  // Team
  allowInvites: boolean
  defaultRole: string
  requireApproval: boolean
  maxMembers: number

  // Advanced
  debugMode: boolean
  telemetry: boolean
  betaFeatures: boolean
  customEndpoint: string
  webhookUrl: string
}

const settingsSections: SettingsSection[] = [
  {
    id: 'general',
    title: 'General',
    description: 'Basic settings and preferences',
    icon: Settings
  },
  {
    id: 'api-keys',
    title: 'API Keys',
    description: 'Manage AI provider credentials',
    icon: Key,
    badge: 'Required',
    badgeColor: 'bg-orange-500/20 text-orange-400 border-orange-500/30'
  },
  {
    id: 'notifications',
    title: 'Notifications',
    description: 'Alerts and communication preferences',
    icon: Bell
  },
  {
    id: 'security',
    title: 'Security',
    description: 'Privacy and security settings',
    icon: Shield
  },
  {
    id: 'billing',
    title: 'Billing',
    description: 'Subscription and payment settings',
    icon: CreditCard,
    badge: 'Pro',
    badgeColor: 'bg-purple-500/20 text-purple-400 border-purple-500/30'
  },
  {
    id: 'roles',
    title: 'Role Management',
    description: 'Manage roles and permissions',
    icon: Shield,
    href: '/organization/permissions'
  },
  {
    id: 'integrations',
    title: 'Integrations',
    description: 'Third-party connections',
    icon: Layers
  },
  {
    id: 'advanced',
    title: 'Advanced',
    description: 'Developer and power user settings',
    icon: Terminal
  }
]

export default function EnterpriseSettings() {
  const { data: session } = useSession()
  const { setTheme, theme: activeTheme } = useTheme()
  const [selectedSection, setSelectedSection] = useState('general')
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // Settings state
  const [settings, setSettings] = useState<SettingsState>({
    // General
    theme: 'dark',
    language: 'en',
    timezone: 'UTC',
    dateFormat: 'MM/DD/YYYY',
    currency: 'USD',

    // Notifications
    emailNotifications: true,
    pushNotifications: false,
    smsNotifications: false,
    notificationFrequency: 'realtime',
    digestTime: '09:00',

    // Security
    twoFactorAuth: false,
    sessionTimeout: 30,
    ipWhitelist: [] as string[],
    apiRateLimit: 1000,

    // AI Settings
    defaultModel: 'gpt-4o',
    autoOptimize: true,
    streamResponses: true,
    saveHistory: true,
    contextWindow: 8000,
    temperature: 0.7,
    maxTokens: 4000,

    // Billing
    billingEmail: session?.user?.email || '',
    invoiceFrequency: 'monthly',
    paymentMethod: 'card',
    spendingLimit: 1000,
    alertThreshold: 80,

    // Team
    allowInvites: true,
    defaultRole: 'viewer',
    requireApproval: true,
    maxMembers: 10,

    // Advanced
    debugMode: false,
    telemetry: true,
    betaFeatures: false,
    customEndpoint: '',
    webhookUrl: ''
  })

  const [apiKeys, setApiKeys] = useState<any[]>([])
  const [showAddKeyDialog, setShowAddKeyDialog] = useState(false)
  const [newKey, setNewKey] = useState({ provider: '', key: '', name: '' })

  useEffect(() => {
    loadSettings()
    loadApiKeys()
  }, [])

  const loadSettings = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/settings')
      if (response.ok) {
        const data = await response.json()
        setSettings(prev => ({ ...prev, ...data }))
      }
    } catch (error) {
      console.error('Failed to load settings:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const loadApiKeys = async () => {
    try {
      const response = await fetch('/api/settings/api-keys')
      if (response.ok) {
        const data = await response.json()
        console.log('Loaded API keys:', data)
        setApiKeys(data.keys || data || [])
      }
    } catch (error) {
      console.error('Failed to load API keys:', error)
    }
  }

  const saveSettings = async () => {
    try {
      setIsSaving(true)
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      })

      if (response.ok) {
        toast.success('Settings saved successfully')
      } else {
        throw new Error('Failed to save settings')
      }
    } catch (error) {
      toast.error('Failed to save settings')
      console.error(error)
    } finally {
      setIsSaving(false)
    }
  }

  const addApiKey = async () => {
    if (!newKey.provider || !newKey.key) return

    try {
      const response = await fetch('/api/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newKey)
      })

      if (response.ok) {
        toast.success('API key added successfully')
        setShowAddKeyDialog(false)
        setNewKey({ provider: '', key: '', name: '' })
        loadApiKeys()
      }
    } catch (error) {
      toast.error('Failed to add API key')
    }
  }

  const deleteApiKey = async (keyId: string) => {
    try {
      const response = await fetch(`/api/keys/${keyId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        toast.success('API key deleted')
        loadApiKeys()
      }
    } catch (error) {
      toast.error('Failed to delete API key')
    }
  }

  const renderSectionContent = () => {
    switch (selectedSection) {
      case 'general':
        return (
          <div className="space-y-6">
            {/* Appearance */}
            <Card className="bg-surface-1 border-subtle">
              <CardHeader>
                <CardTitle className="text-primary flex items-center gap-2">
                  <Palette className="w-5 h-5 text-indigo-500" />
                  Appearance
                </CardTitle>
                <CardDescription className="text-secondary">
                  Customize the look and feel
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-primary">Theme</p>
                    <p className="text-xs text-secondary">Choose your preferred theme</p>
                  </div>
                  <Select
                    value={activeTheme || settings.theme}
                    onValueChange={(v) => {
                      setSettings(s => ({ ...s, theme: v }))
                      setTheme(v)
                    }}
                  >
                    <SelectTrigger className="w-32 bg-surface-2 border-default text-primary">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dark">Dark</SelectItem>
                      <SelectItem value="light">Light</SelectItem>
                      <SelectItem value="system">System</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-primary">Compact Mode</p>
                    <p className="text-xs text-secondary">Reduce spacing and padding</p>
                  </div>
                  <Switch />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-primary">Animations</p>
                    <p className="text-xs text-secondary">Enable smooth transitions</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>

            {/* Localization */}
            <Card className="bg-surface-1 border-subtle">
              <CardHeader>
                <CardTitle className="text-primary flex items-center gap-2">
                  <Globe className="w-5 h-5 text-indigo-500" />
                  Localization
                </CardTitle>
                <CardDescription className="text-secondary">
                  Language and regional settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-secondary mb-2 block">Language</label>
                    <Select value={settings.language} onValueChange={(v) => setSettings(s => ({ ...s, language: v }))}>
                      <SelectTrigger className="bg-surface-2 border-default text-primary">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="es">Español</SelectItem>
                        <SelectItem value="fr">Français</SelectItem>
                        <SelectItem value="de">Deutsch</SelectItem>
                        <SelectItem value="ja">日本語</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm text-secondary mb-2 block">Timezone</label>
                    <Select value={settings.timezone} onValueChange={(v) => setSettings(s => ({ ...s, timezone: v }))}>
                      <SelectTrigger className="bg-surface-2 border-default text-primary">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="UTC">UTC</SelectItem>
                        <SelectItem value="EST">Eastern</SelectItem>
                        <SelectItem value="CST">Central</SelectItem>
                        <SelectItem value="MST">Mountain</SelectItem>
                        <SelectItem value="PST">Pacific</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm text-secondary mb-2 block">Date Format</label>
                    <Select value={settings.dateFormat} onValueChange={(v) => setSettings(s => ({ ...s, dateFormat: v }))}>
                      <SelectTrigger className="bg-surface-2 border-default text-primary">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                        <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                        <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm text-secondary mb-2 block">Currency</label>
                    <Select value={settings.currency} onValueChange={(v) => setSettings(s => ({ ...s, currency: v }))}>
                      <SelectTrigger className="bg-surface-2 border-default text-primary">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD ($)</SelectItem>
                        <SelectItem value="EUR">EUR (€)</SelectItem>
                        <SelectItem value="GBP">GBP (£)</SelectItem>
                        <SelectItem value="JPY">JPY (¥)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )

      case 'api-keys':
        return (
          <div className="space-y-6">
            {/* API Keys Summary */}
            <Card className="bg-surface-1 backdrop-blur-xl border-subtle">
              <CardHeader>
                <CardTitle className="text-primary flex items-center gap-2">
                  <Key className="w-5 h-5 text-indigo-500" />
                  API Keys Management
                </CardTitle>
                <CardDescription className="text-secondary">
                  Your AI provider credentials are managed centrally
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Show summary of existing keys */}
                {apiKeys.length > 0 ? (
                  <div className="space-y-3">
                    <p className="text-sm text-secondary mb-3">You have {apiKeys.length} API key(s) configured:</p>
                    {apiKeys.map((key) => (
                      <div key={key.id} className="flex items-center gap-3 p-3 bg-surface-2 rounded-lg">
                        {getAIProviderLogo(key.provider)}
                        <div className="flex-1">
                          <p className="text-sm font-medium text-primary">{key.provider}</p>
                          <p className="text-xs text-secondary">
                            {key.maskedKey || `••••••••••${key.key?.slice(-4) || ''}`}
                          </p>
                        </div>
                        {key.isActive ? (
                          <Badge className="bg-green-500/20 text-green-600 dark:text-green-400 border-green-500/30">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Active
                          </Badge>
                        ) : (
                          <Badge className="bg-gray-500/20 text-gray-600 dark:text-gray-400 border-gray-500/30">
                            Inactive
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Key className="w-12 h-12 text-muted mx-auto mb-3" />
                    <p className="text-secondary">No API keys configured yet</p>
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={() => window.location.href = '/settings/api-keys'}
                    className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-gray-900 dark:text-white"
                  >
                    <Key className="w-4 h-4 mr-2" />
                    Manage API Keys
                  </Button>
                  <Button
                    onClick={loadApiKeys}
                    variant="outline"
                    className="border-default bg-surface-2 hover:bg-surface-3 text-primary"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )

      case 'notifications':
        return (
          <div className="space-y-6">
            {/* Notification Preferences */}
            <Card className="bg-surface-1 border-subtle">
              <CardHeader>
                <CardTitle className="text-primary flex items-center gap-2">
                  <Bell className="w-5 h-5 text-indigo-500" />
                  Notification Preferences
                </CardTitle>
                <CardDescription className="text-secondary">
                  Choose how you want to be notified
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-muted" />
                    <div>
                      <p className="text-sm font-medium text-primary">Email Notifications</p>
                      <p className="text-xs text-secondary">Receive updates via email</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings.emailNotifications}
                    onCheckedChange={(v) => setSettings(s => ({ ...s, emailNotifications: v }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Smartphone className="w-5 h-5 text-muted" />
                    <div>
                      <p className="text-sm font-medium text-primary">Push Notifications</p>
                      <p className="text-xs text-secondary">Browser and mobile alerts</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings.pushNotifications}
                    onCheckedChange={(v) => setSettings(s => ({ ...s, pushNotifications: v }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-5 h-5 text-muted" />
                    <div>
                      <p className="text-sm font-medium text-primary">SMS Notifications</p>
                      <p className="text-xs text-secondary">Critical alerts via SMS</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings.smsNotifications}
                    onCheckedChange={(v) => setSettings(s => ({ ...s, smsNotifications: v }))}
                  />
                </div>

                <div className="pt-4 border-t border-subtle">
                  <label className="text-sm text-secondary mb-2 block">Notification Frequency</label>
                  <Select
                    value={settings.notificationFrequency}
                    onValueChange={(v) => setSettings(s => ({ ...s, notificationFrequency: v }))}
                  >
                    <SelectTrigger className="bg-surface-2 border-default text-primary">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="realtime">Real-time</SelectItem>
                      <SelectItem value="hourly">Hourly Digest</SelectItem>
                      <SelectItem value="daily">Daily Digest</SelectItem>
                      <SelectItem value="weekly">Weekly Summary</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </div>
        )

      case 'security':
        return (
          <div className="space-y-6">
            {/* Two-Factor Authentication */}
            {/* Two-Factor Authentication */}
            <Card className="bg-surface-1 border-subtle">
              <CardHeader>
                <CardTitle className="text-primary flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-indigo-500" />
                  Two-Factor Authentication
                </CardTitle>
                <CardDescription className="text-secondary">
                  Add an extra layer of security to your account
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-primary">Enable 2FA</p>
                    <p className="text-xs text-secondary">Require authentication code on login</p>
                  </div>
                  <Switch
                    checked={settings.twoFactorAuth}
                    onCheckedChange={(v) => setSettings(s => ({ ...s, twoFactorAuth: v }))}
                  />
                </div>

                {settings.twoFactorAuth && (
                  <div className="p-4 bg-surface-2 rounded-lg">
                    <p className="text-sm text-secondary mb-3">Scan this QR code with your authenticator app:</p>
                    <div className="bg-white p-4 rounded-lg w-32 h-32 mx-auto">
                      {/* QR Code would go here */}
                      <div className="bg-gray-300 w-full h-full rounded" />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Session Management */}
            <Card className="bg-surface-1 border-subtle">
              <CardHeader>
                <CardTitle className="text-primary flex items-center gap-2">
                  <Clock className="w-5 h-5 text-indigo-500" />
                  Session Management
                </CardTitle>
                <CardDescription className="text-secondary">
                  Control your session security settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm text-secondary mb-2 block">Session Timeout (minutes)</label>
                  <div className="flex items-center gap-4">
                    <Slider
                      value={[settings.sessionTimeout]}
                      onValueChange={([v]) => setSettings(s => ({ ...s, sessionTimeout: v }))}
                      max={120}
                      min={5}
                      step={5}
                      className="flex-1"
                    />
                    <span className="text-primary font-medium w-12">{settings.sessionTimeout}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-primary">Remember Me</p>
                    <p className="text-xs text-secondary">Stay logged in for 30 days</p>
                  </div>
                  <Switch />
                </div>
              </CardContent>
            </Card>

            {/* API Security */}
            <Card className="bg-surface-1 border-subtle">
              <CardHeader>
                <CardTitle className="text-primary flex items-center gap-2">
                  <Lock className="w-5 h-5 text-indigo-500" />
                  API Security
                </CardTitle>
                <CardDescription className="text-secondary">
                  Secure your API access
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm text-secondary mb-2 block">Rate Limit (requests/hour)</label>
                  <Input
                    type="number"
                    value={settings.apiRateLimit}
                    onChange={(e) => setSettings(s => ({ ...s, apiRateLimit: parseInt(e.target.value) || 1000 }))}
                    className="bg-surface-2 border-default text-primary"
                  />
                </div>

                <div>
                  <label className="text-sm text-secondary mb-2 block">IP Whitelist</label>
                  <Textarea
                    placeholder="Enter IP addresses (one per line)"
                    className="bg-surface-2 border-default text-primary placeholder:text-muted min-h-[100px]"
                    value={settings.ipWhitelist.join('\n')}
                    onChange={(e) => setSettings(s => ({ ...s, ipWhitelist: e.target.value.split('\n').filter(Boolean) }))}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )

      case 'billing':
        return (
          <div className="space-y-6">
            {/* Billing Overview */}
            <Card className="bg-gray-900/50 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-indigo-400" />
                  Billing Overview
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Manage your subscription and payment
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-800/50 rounded-lg">
                    <p className="text-xs text-gray-400 mb-1">Current Plan</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">Free</p>
                  </div>
                  <div className="p-4 bg-gray-800/50 rounded-lg">
                    <p className="text-xs text-gray-400 mb-1">Monthly Usage</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">$0.00</p>
                  </div>
                </div>

                <Button
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                  onClick={() => window.location.href = '/upgrade'}
                >
                  <Crown className="w-4 h-4 mr-2" />
                  Upgrade to Pro
                </Button>
              </CardContent>
            </Card>

            {/* Billing Settings */}
            <Card className="bg-gray-900/50 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Settings className="w-5 h-5 text-indigo-400" />
                  Billing Settings
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Configure billing preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Billing Email</label>
                  <Input
                    type="email"
                    value={settings.billingEmail}
                    onChange={(e) => setSettings(s => ({ ...s, billingEmail: e.target.value }))}
                    className="bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Invoice Frequency</label>
                  <Select
                    value={settings.invoiceFrequency}
                    onValueChange={(v) => setSettings(s => ({ ...s, invoiceFrequency: v }))}
                  >
                    <SelectTrigger className="bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="annually">Annually</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Spending Limit ($/month)</label>
                  <Input
                    type="number"
                    value={settings.spendingLimit}
                    onChange={(e) => setSettings(s => ({ ...s, spendingLimit: parseInt(e.target.value) || 1000 }))}
                    className="bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Alert Threshold (%)</label>
                  <div className="flex items-center gap-4">
                    <Slider
                      value={[settings.alertThreshold]}
                      onValueChange={([v]) => setSettings(s => ({ ...s, alertThreshold: v }))}
                      max={100}
                      min={50}
                      step={5}
                      className="flex-1"
                    />
                    <span className="text-white font-medium w-12">{settings.alertThreshold}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )

      case 'ai-preferences':
        return (
          <div className="space-y-6">
            {/* Model Preferences */}
            <Card className="bg-gray-900/50 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Brain className="w-5 h-5 text-indigo-400" />
                  Model Preferences
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Configure your AI model preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Default Model</label>
                  <Select
                    value={settings.defaultModel}
                    onValueChange={(v) => setSettings(s => ({ ...s, defaultModel: v }))}
                  >
                    <SelectTrigger className="bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gpt-4o">GPT-4o</SelectItem>
                      <SelectItem value="gpt-4o-mini">GPT-4o Mini</SelectItem>
                      <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                      <SelectItem value="claude-3-opus">Claude 3 Opus</SelectItem>
                      <SelectItem value="claude-3-sonnet">Claude 3.5 Sonnet</SelectItem>
                      <SelectItem value="claude-3-haiku">Claude 3 Haiku</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Auto-Optimize</p>
                    <p className="text-xs text-gray-400">Automatically select best model</p>
                  </div>
                  <Switch
                    checked={settings.autoOptimize}
                    onCheckedChange={(v) => setSettings(s => ({ ...s, autoOptimize: v }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Stream Responses</p>
                    <p className="text-xs text-gray-400">Show AI responses as they generate</p>
                  </div>
                  <Switch
                    checked={settings.streamResponses}
                    onCheckedChange={(v) => setSettings(s => ({ ...s, streamResponses: v }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Save History</p>
                    <p className="text-xs text-gray-400">Keep conversation history</p>
                  </div>
                  <Switch
                    checked={settings.saveHistory}
                    onCheckedChange={(v) => setSettings(s => ({ ...s, saveHistory: v }))}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Advanced AI Settings */}
            <Card className="bg-surface-1 border-subtle">
              <CardHeader>
                <CardTitle className="text-primary flex items-center gap-2">
                  <Zap className="w-5 h-5 text-indigo-500" />
                  Advanced Settings
                </CardTitle>
                <CardDescription className="text-secondary">
                  Fine-tune AI behavior
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm text-secondary mb-2 block">Temperature ({settings.temperature})</label>
                  <Slider
                    value={[settings.temperature]}
                    onValueChange={([v]) => setSettings(s => ({ ...s, temperature: v }))}
                    max={2}
                    min={0}
                    step={0.1}
                    className="flex-1"
                  />
                  <p className="text-xs text-muted mt-1">Higher values make output more random</p>
                </div>

                <div>
                  <label className="text-sm text-secondary mb-2 block">Max Tokens</label>
                  <Input
                    type="number"
                    value={settings.maxTokens}
                    onChange={(e) => setSettings(s => ({ ...s, maxTokens: parseInt(e.target.value) || 4000 }))}
                    className="bg-surface-2 border-default text-primary"
                  />
                </div>

                <div>
                  <label className="text-sm text-secondary mb-2 block">Context Window</label>
                  <Input
                    type="number"
                    value={settings.contextWindow}
                    onChange={(e) => setSettings(s => ({ ...s, contextWindow: parseInt(e.target.value) || 8000 }))}
                    className="bg-surface-2 border-default text-primary"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )

      case 'integrations':
        return (
          <div className="space-y-6">
            <InstalledIntegrationsPage />
          </div>
        )

      case 'advanced':
        return (
          <div className="space-y-6">
            {/* Developer Settings */}
            <Card className="bg-surface-1 border-subtle">
              <CardHeader>
                <CardTitle className="text-primary flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-indigo-500" />
                  Developer Settings
                </CardTitle>
                <CardDescription className="text-secondary">
                  Advanced configuration options
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-primary">Debug Mode</p>
                    <p className="text-xs text-secondary">Show detailed logs and errors</p>
                  </div>
                  <Switch
                    checked={settings.debugMode}
                    onCheckedChange={(v) => setSettings(s => ({ ...s, debugMode: v }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-primary">Telemetry</p>
                    <p className="text-xs text-secondary">Share usage data to improve the product</p>
                  </div>
                  <Switch
                    checked={settings.telemetry}
                    onCheckedChange={(v) => setSettings(s => ({ ...s, telemetry: v }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-primary">Beta Features</p>
                    <p className="text-xs text-secondary">Try experimental features</p>
                  </div>
                  <Switch
                    checked={settings.betaFeatures}
                    onCheckedChange={(v) => setSettings(s => ({ ...s, betaFeatures: v }))}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Integrations */}
            <Card className="bg-surface-1 border-subtle">
              <CardHeader>
                <CardTitle className="text-primary flex items-center gap-2">
                  <Workflow className="w-5 h-5 text-indigo-500" />
                  Integrations
                </CardTitle>
                <CardDescription className="text-secondary">
                  Connect external services
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm text-secondary mb-2 block">Custom API Endpoint</label>
                  <Input
                    type="url"
                    placeholder="https://api.example.com/v1"
                    value={settings.customEndpoint}
                    onChange={(e) => setSettings(s => ({ ...s, customEndpoint: e.target.value }))}
                    className="bg-surface-2 border-default text-primary placeholder:text-muted"
                  />
                </div>

                <div>
                  <label className="text-sm text-secondary mb-2 block">Webhook URL</label>
                  <Input
                    type="url"
                    placeholder="https://your-webhook.com/endpoint"
                    value={settings.webhookUrl}
                    onChange={(e) => setSettings(s => ({ ...s, webhookUrl: e.target.value }))}
                    className="bg-surface-2 border-default text-primary placeholder:text-muted"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Data Management */}
            <Card className="bg-surface-1 border-subtle">
              <CardHeader>
                <CardTitle className="text-primary flex items-center gap-2">
                  <Database className="w-5 h-5 text-indigo-500" />
                  Data Management
                </CardTitle>
                <CardDescription className="text-secondary">
                  Manage your data and privacy
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button variant="outline" className="w-full border-default bg-surface-2 hover:bg-surface-3 text-primary">
                  <Download className="w-4 h-4 mr-2" />
                  Export All Data
                </Button>

                <Button variant="outline" className="w-full border-default bg-surface-2 hover:bg-surface-3 text-primary">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear History
                </Button>

                <Button variant="outline" className="w-full border-red-700 bg-red-900/20 hover:bg-red-900/30 text-red-500 dark:text-red-400">
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Delete Account
                </Button>
              </CardContent>
            </Card>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-surface-0 relative overflow-hidden transition-colors duration-300">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/10 via-transparent to-purple-900/10 dark:from-indigo-900/20 dark:via-black dark:to-purple-900/20" />
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            rotate: [360, 180, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-3xl"
        />
      </div>

      <div className="relative z-10">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl shadow-lg">
                  <Settings className="w-8 h-8 text-gray-900 dark:text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-primary">Settings</h1>
                  <p className="text-secondary mt-1">Manage your account and preferences</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  className="border-default bg-surface-2 hover:bg-surface-3 text-primary"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
                <Button
                  onClick={saveSettings}
                  disabled={isSaving}
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all"
                >
                  {isSaving ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  Save Changes
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Main Content */}
          <div className="grid grid-cols-12 gap-6">
            {/* Sidebar */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="col-span-3"
            >
              <div className="bg-surface-1 backdrop-blur-xl rounded-2xl border border-subtle p-4 shadow-sm">
                <div className="space-y-1">
                  {settingsSections.map((section) => {
                    const Icon = section.icon
                    return (
                      <button
                        key={section.id}
                        onClick={() => {
                          if (section.href) {
                            window.location.href = section.href
                          } else {
                            setSelectedSection(section.id)
                          }
                        }}
                        className={cn(
                          "w-full text-left px-4 py-3 rounded-lg transition-all flex items-center gap-3",
                          selectedSection === section.id
                            ? "bg-gradient-to-r from-indigo-600/90 to-purple-600/90 text-white shadow-md"
                            : "hover:bg-surface-3 text-secondary hover:text-primary"
                        )}
                      >
                        <Icon className="w-5 h-5" />
                        <div className="flex-1">
                          <p className="font-medium">{section.title}</p>
                          <p className={cn("text-xs opacity-80", selectedSection === section.id ? "text-indigo-100" : "text-muted")}>{section.description}</p>
                        </div>
                        {section.badge && (
                          <Badge className={cn("text-xs", section.badgeColor)}>
                            {section.badge}
                          </Badge>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            </motion.div>

            {/* Content Area */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="col-span-9"
            >
              <div className="bg-surface-1 backdrop-blur-xl rounded-2xl border border-subtle p-6 shadow-sm">
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                  </div>
                ) : (
                  renderSectionContent()
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Add API Key Dialog */}
      <Dialog open={showAddKeyDialog} onOpenChange={setShowAddKeyDialog}>
        <DialogContent className="bg-white dark:bg-gray-900 border-gray-800 text-gray-900 dark:text-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Key className="w-5 h-5 text-indigo-400" />
              Add API Key
            </DialogTitle>
            <DialogDescription className="text-gray-600 dark:text-gray-400">
              Connect your AI provider account
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm text-gray-400 mb-2 block">Provider</label>
              <Select value={newKey.provider} onValueChange={(v) => setNewKey(k => ({ ...k, provider: v }))}>
                <SelectTrigger className="bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">
                  <SelectValue placeholder="Select provider" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="openai">OpenAI</SelectItem>
                  <SelectItem value="anthropic">Anthropic</SelectItem>
                  <SelectItem value="google">Google AI</SelectItem>
                  <SelectItem value="xai">xAI (Grok)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm text-gray-400 mb-2 block">Key Name (Optional)</label>
              <Input
                value={newKey.name}
                onChange={(e) => setNewKey(k => ({ ...k, name: e.target.value }))}
                placeholder="e.g., Production Key"
                className="bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-white placeholder-gray-400"
              />
            </div>

            <div>
              <label className="text-sm text-gray-400 mb-2 block">API Key</label>
              <Input
                type="password"
                value={newKey.key}
                onChange={(e) => setNewKey(k => ({ ...k, key: e.target.value }))}
                placeholder="sk-..."
                className="bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-white placeholder-gray-400"
              />
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button
              variant="outline"
              onClick={() => setShowAddKeyDialog(false)}
              className="border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 hover:bg-gray-700"
            >
              Cancel
            </Button>
            <Button
              onClick={addApiKey}
              disabled={!newKey.provider || !newKey.key}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
            >
              Add Key
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}