'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { signOut, useSession } from 'next-auth/react'
import { Logo } from '@/components/ui/Logo'
import {
  LayoutDashboard,
  Calculator,
  Users,
  Settings,
  CreditCard,
  LogOut,
  Menu,
  X,
  ChevronDown,
  HelpCircle,
  FileText,
  BarChart3,
  Shield,
  Zap,
  Globe,
  User,
  Home,
  TrendingUp,
  Brain,
  Target,
  Building2,
  Layers,
  DollarSign,
  BookOpen,
  AlertTriangle,
  Sparkles,
  Key,
  Activity,
  Bell,
  Award,
  Code2,
  Wrench,
  ArrowLeftRight,
  Leaf,
} from 'lucide-react'
import { EnhancedNotificationBell } from '@/components/notifications/EnhancedNotificationBell'
import KeyStatusBar from '@/components/global/KeyStatusBar'
import { ThemeToggle } from '@/components/ThemeToggle'
import { usePageVisibility } from '@/hooks/usePageVisibility'

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
  badge?: string
  children?: NavItem[]
  visibility: 'all' | 'auth' | 'visitor' // Who can see this item
}

export default function Navigation() {
  const pathname = usePathname()
  const { data: session, status } = useSession()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const [hasMultipleOrgs, setHasMultipleOrgs] = useState(false)

  // Use page visibility hook
  const { isRouteDisabled, loading: visibilityLoading } = usePageVisibility()

  // Check for multiple organizations
  useEffect(() => {
    if (status === 'authenticated') {
      const checkOrgs = async () => {
        try {
          const response = await fetch('/api/organization/switch')
          if (response.ok) {
            const data = await response.json()
            if (data.memberships && data.memberships.length > 1) {
              setHasMultipleOrgs(true)
            }
          }
        } catch (error) {
          console.error('Failed to check organizations:', error)
        }
      }
      checkOrgs()
    }
  }, [status])

  // Different navigation items for visitors vs authenticated users
  const visitorNavItems: NavItem[] = [
    {
      label: 'Products',
      href: '#',
      icon: Layers,
      visibility: 'visitor',
      children: [
        { label: 'AiOptimise Chat', href: '/aioptimise', icon: Sparkles, visibility: 'all' },
        { label: 'Cost Calculator', href: '/ai-cost-calculator', icon: Calculator, visibility: 'all' },
        { label: 'AI Models', href: '/models', icon: Brain, visibility: 'all' },
        { label: 'Integrations', href: '/integrations', icon: Globe, visibility: 'all' }
      ]
    },
    {
      label: 'Solutions',
      href: '#',
      icon: Target,
      visibility: 'visitor',
      children: [
        { label: 'For Startups', href: '/startups', icon: Zap, visibility: 'all' },
        { label: 'For Enterprise', href: '/enterprise', icon: Building2, visibility: 'all' },
        { label: 'For Agencies', href: '/agencies', icon: Users, visibility: 'all' },
        { label: 'For Developers', href: '/solutions/developers', icon: FileText, visibility: 'all' }
      ]
    },
    {
      label: 'Pricing',
      href: '/pricing',
      icon: DollarSign,
      visibility: 'visitor'
    },
    {
      label: 'Docs',
      href: '/docs',
      icon: BookOpen,
      visibility: 'visitor'
    }
  ]

  // Check if user is admin (you can customize this logic based on your auth setup)
  const isAdmin = session?.user?.email?.includes('@aicostguardian') || (session?.user as any)?.role === 'admin'

  // Super admin check for specific user
  const isSuperAdmin = session?.user?.email === 'victor@aicostguardian.com'

  const authenticatedNavItems: NavItem[] = [
    {
      label: 'Dashboard',
      href: '/summary',
      icon: LayoutDashboard,
      visibility: 'auth',
      children: [
        { label: 'Summary', href: '/summary', icon: LayoutDashboard, visibility: 'auth' },
        { label: 'Analytics', href: '/analytics', icon: Brain, visibility: 'auth' },
        { label: 'Usage Logs', href: '/usage-logs', icon: FileText, visibility: 'auth' },
        { label: 'Green (CO₂)', href: '/green', icon: Leaf, visibility: 'auth' },
        { label: 'Alerts', href: '/alerts', icon: AlertTriangle, visibility: 'auth' },
        { label: 'Monitoring', href: '/monitoring/dashboard', icon: Activity, visibility: 'auth' }
      ]
    },
    {
      label: 'Tools',
      href: '#',
      icon: Wrench,
      visibility: 'auth',
      children: [
        { label: 'AiOptimise', href: '/aioptimise', icon: Sparkles, visibility: 'auth' },
        { label: 'Code Mode', href: '/code-mode', icon: Code2, visibility: 'auth' },
        { label: 'Cost Calculator', href: '/ai-cost-calculator', icon: Calculator, visibility: 'auth' }
      ]
    },
    // Organization Menu - Visible to Admins OR Users with multiple organizations
    ...((isAdmin || hasMultipleOrgs) ? [{
      label: 'Organization',
      href: '/organization',
      icon: Building2,
      visibility: 'auth' as const,
      children: [
        // Admin Options
        ...(isAdmin ? [
          { label: 'Overview', href: '/organization', icon: Building2, visibility: 'auth' as const },
          { label: 'Team Members', href: '/organization/members', icon: Users, visibility: 'auth' as const },
          { label: 'Permissions', href: '/organization/permissions', icon: Shield, visibility: 'auth' as const },
          { label: 'Usage Limits', href: '/organization/usage-limits', icon: Activity, visibility: 'auth' as const }
        ] : []),
        // Multi-Org Switcher
        ...(hasMultipleOrgs ? [
          { label: 'Switch Organization', href: '/organization/switch', icon: ArrowLeftRight, visibility: 'auth' as const }
        ] : [])
      ]
    }] : []),
    {
      label: 'Settings',
      href: '/settings',
      icon: Settings,
      visibility: 'auth',
      children: [
        // Super Admin Options
        ...(isAdmin ? [
          { label: 'Super Admin Dashboard', href: '/super-admin', icon: Shield, badge: 'Admin', visibility: 'auth' as const },
          { label: 'Manage Organizations', href: '/super-admin?tab=organizations', icon: Building2, badge: 'Admin', visibility: 'auth' as const },
          { label: 'System Health', href: '/super-admin?tab=health', icon: Activity, visibility: 'auth' as const },
        ] : []),
        // Super Admin Only - Page Inventory
        ...(isSuperAdmin ? [
          { label: 'Page Inventory', href: '/settings/inventory', icon: Layers, badge: 'Admin', visibility: 'auth' as const },
        ] : []),
        { label: 'General Settings', href: '/settings', icon: Settings, visibility: 'auth' },
        { label: 'Roles & Permissions', href: '/settings/roles', icon: Shield, visibility: 'auth' },
        { label: 'API Keys', href: '/settings/api-keys', icon: Key, visibility: 'auth' },
        { label: 'Code Mode', href: '/settings/code-mode', icon: Code2, visibility: 'auth' },
        { label: 'Notifications', href: '/notifications/settings', icon: Bell, visibility: 'auth' },

        { label: 'Billing', href: '/billing', icon: CreditCard, visibility: 'auth' }
      ]
    }
  ]

  // Select navigation items based on auth status
  const rawNavigationItems = status === 'authenticated' ? authenticatedNavItems : visitorNavItems

  // Filter out disabled pages (unless user is super admin)
  const navigationItems = isSuperAdmin
    ? rawNavigationItems
    : rawNavigationItems
      .filter(item => !isRouteDisabled(item.href))
      .map(item => ({
        ...item,
        children: item.children?.filter(child => !isRouteDisabled(child.href))
      }))
      .filter(item => (item.children && item.children.length > 0) || !item.children)

  useEffect(() => {
    setMobileMenuOpen(false)
    setActiveDropdown(null)
  }, [pathname])

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    if (href === '#') return false
    return pathname.startsWith(href)
  }

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/' })
  }

  // Don't show navigation on auth pages or Clarity UI
  if (pathname.startsWith('/auth/') || pathname.startsWith('/clarity')) {
    return null
  }

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-black/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Main Nav */}
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center">
              <Logo size="sm" showText={false} className="h-8" />
              <span className="ml-2 font-bold text-xl hidden sm:block bg-gradient-to-r from-violet-400 to-purple-400 text-transparent bg-clip-text">
                AICostGuardian
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {/* Home link for all users */}
              {pathname !== '/' && (
                <Link
                  href="/"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white transition-all"
                >
                  <Home className="w-4 h-4" />
                  <span>Home</span>
                </Link>
              )}

              {navigationItems.map((item) => (
                <div key={item.label} className="relative">
                  {item.children ? (
                    <div
                      onMouseEnter={() => setActiveDropdown(item.label)}
                      onMouseLeave={() => setActiveDropdown(null)}
                      className="relative"
                    >
                      <button
                        className={`
                          flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all
                          ${item.children.some(child => isActive(child.href)) || isActive(item.href)
                            ? 'bg-violet-50/50 dark:bg-violet-900/50 text-violet-600 dark:text-violet-300 border border-violet-200 dark:border-violet-500/30'
                            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white'
                          }
                        `}
                      >
                        <item.icon className="w-4 h-4" />
                        <span>{item.label}</span>
                        {item.badge && (
                          <span className={`ml-1 px-1.5 py-0.5 text-xs font-semibold rounded ${item.badge === 'Live'
                            ? 'bg-green-500/20 text-green-400'
                            : item.badge === 'Pro'
                              ? 'bg-gradient-to-r from-violet-500/20 to-purple-500/20 text-violet-300 border border-violet-500/30'
                              : 'bg-gray-700 text-gray-300'
                            }`}>
                            {item.badge}
                          </span>
                        )}
                        <ChevronDown className={`w-3 h-3 transition-transform ${activeDropdown === item.label ? 'rotate-180' : ''
                          }`} />
                      </button>

                      {/* Dropdown Menu - now inside the same hover wrapper */}
                      <AnimatePresence>
                        {activeDropdown === item.label && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                            className="absolute top-full left-0 w-56 z-[100]"
                          >
                            {/* Invisible bridge to prevent gap from triggering onMouseLeave */}
                            <div className="h-2" />
                            <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-lg shadow-xl border border-gray-200 dark:border-gray-800 py-1">
                              {item.children.map((child) => (
                                <Link
                                  key={child.label}
                                  href={child.href}
                                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white transition-all"
                                >
                                  <child.icon className="w-4 h-4" />
                                  <span>{child.label}</span>
                                  {child.badge && (
                                    <span className={`ml-auto px-1.5 py-0.5 text-xs font-semibold rounded ${child.badge === 'Live'
                                      ? 'bg-green-500/20 text-green-400'
                                      : child.badge === 'Try Now'
                                        ? 'bg-violet-500/20 text-violet-300'
                                        : child.badge === 'Coming Soon'
                                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                                          : 'bg-red-500/10 dark:bg-red-500/20 text-red-500 dark:text-red-400'
                                      }`}>
                                      {child.badge}
                                    </span>
                                  )}
                                </Link>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ) : (
                    <Link
                      href={item.href}
                      className={`
                        flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all
                        ${isActive(item.href)
                          ? 'bg-violet-50/50 dark:bg-violet-900/50 text-violet-600 dark:text-violet-300 border border-violet-200 dark:border-violet-500/30'
                          : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white'
                        }
                      `}
                    >
                      <item.icon className="w-4 h-4" />
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className={`ml-1 px-1.5 py-0.5 text-xs font-semibold rounded ${item.badge === 'Live'
                          ? 'bg-green-500/20 text-green-400'
                          : item.badge === 'Pro'
                            ? 'bg-gradient-to-r from-violet-500/20 to-purple-500/20 text-violet-300 border border-violet-500/30'
                            : 'bg-gray-700 text-gray-300'
                          }`}>
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-3">
            {/* API Key Status - only for authenticated users */}
            {status === 'authenticated' && (
              <KeyStatusBar />
            )}

            {/* Notifications - only for authenticated users */}
            {status === 'authenticated' && (
              <EnhancedNotificationBell className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white" />
            )}

            {/* Demo Data Button - available for all */}
            <button
              onClick={() => {
                const event = new CustomEvent('toggleDemoSummary')
                window.dispatchEvent(event)
              }}
              className="relative p-2 text-orange-500 hover:text-orange-400 hover:bg-orange-500/10 rounded-lg transition-colors"
              title="Demo Data Info"
            >
              <AlertTriangle className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            </button>

            {/* User Menu or Auth Buttons */}
            {status === 'authenticated' && session?.user ? (
              <div className="relative">
                <button
                  onClick={() => setActiveDropdown(activeDropdown === 'user' ? null : 'user')}
                  className="flex items-center gap-2 p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/50 rounded-lg transition-colors"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                    {session.user.name?.[0] || session.user.email?.[0] || 'U'}
                  </div>
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </button>

                <AnimatePresence>
                  {activeDropdown === 'user' && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute top-full right-0 pt-2 w-56 z-[100]"
                    >
                      <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-lg shadow-xl border border-gray-200 dark:border-gray-800 py-1">
                        <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-800">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {session.user.name || 'User'}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            {session.user.email}
                          </p>
                        </div>
                        <Link
                          href="/dashboard"
                          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white"
                        >
                          <LayoutDashboard className="w-4 h-4" />
                          <span>Dashboard</span>
                        </Link>
                        <Link
                          href="/profile"
                          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white"
                        >
                          <User className="w-4 h-4" />
                          <span>Profile</span>
                        </Link>
                        <Link
                          href="/settings"
                          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white"
                        >
                          <Settings className="w-4 h-4" />
                          <span>Settings</span>
                        </Link>
                        <Link
                          href="/settings/api-keys"
                          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white"
                        >
                          <Key className="w-4 h-4" />
                          <span>API Keys</span>
                        </Link>
                        <Link
                          href="/billing"
                          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white"
                        >
                          <CreditCard className="w-4 h-4" />
                          <span>Billing</span>
                        </Link>
                        <div className="border-t border-gray-200 dark:border-gray-800 mt-1 pt-1">
                          <button
                            onClick={handleSignOut}
                            className="flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 w-full text-left"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/auth/signin"
                  className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/signup"
                  className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-violet-600 to-purple-600 rounded-lg hover:from-violet-700 hover:to-purple-700 transition-all shadow-lg shadow-violet-500/25"
                >
                  Get Started
                </Link>
              </div>
            )}


            {/* Theme Toggle - available for all */}
            <ThemeToggle />

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800/50 rounded-lg transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800"
          >
            <div className="px-4 py-4 space-y-1">
              {pathname !== '/' && (
                <Link
                  href="/"
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white transition-all"
                >
                  <Home className="w-4 h-4" />
                  <span>Home</span>
                </Link>
              )}

              {navigationItems.map((item) => (
                <div key={item.label}>
                  {!item.children ? (
                    <Link
                      href={item.href}
                      className={`
                        flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all
                        ${isActive(item.href)
                          ? 'bg-violet-50/50 dark:bg-violet-900/50 text-violet-600 dark:text-violet-300 border border-violet-200 dark:border-violet-500/30'
                          : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white'
                        }
                      `}
                    >
                      <item.icon className="w-4 h-4" />
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className={`ml-auto px-1.5 py-0.5 text-xs font-semibold rounded ${item.badge === 'Live'
                          ? 'bg-green-500/20 text-green-400'
                          : item.badge === 'Pro'
                            ? 'bg-gradient-to-r from-violet-500/20 to-purple-500/20 text-violet-300'
                            : 'bg-gray-700 text-gray-300'
                          }`}>
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  ) : (
                    <>
                      <div className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-500 dark:text-gray-300">
                        <item.icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </div>
                      <div className="ml-7 mt-1 space-y-1">
                        {item.children.map((child) => (
                          <Link
                            key={child.label}
                            href={child.href}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                          >
                            <child.icon className="w-3 h-3" />
                            <span>{child.label}</span>
                            {child.badge && (
                              <span className={`ml-auto px-1.5 py-0.5 text-xs font-semibold rounded ${child.badge === 'Live'
                                ? 'bg-green-500/20 text-green-400'
                                : child.badge === 'Try Now'
                                  ? 'bg-violet-500/20 text-violet-300'
                                  : child.badge === 'Coming Soon'
                                    ? 'bg-gray-700 text-gray-400'
                                    : 'bg-red-500/20 text-red-400'
                                }`}>
                                {child.badge}
                              </span>
                            )}
                          </Link>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ))}

              {status === 'authenticated' ? (
                <div className="border-t border-gray-200 dark:border-gray-800 pt-3 mt-3">
                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-red-400 hover:bg-red-500/10 rounded-lg w-full"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <div className="border-t border-gray-200 dark:border-gray-800 pt-3 mt-3 space-y-2">
                  <Link
                    href="/auth/signin"
                    className="block px-3 py-2 text-sm font-medium text-center text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white border border-gray-200 dark:border-gray-700 rounded-lg"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/auth/signup"
                    className="block px-3 py-2 text-sm font-medium text-center text-white bg-gradient-to-r from-violet-600 to-purple-600 rounded-lg"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}