'use client';

import React, { useState, useMemo } from 'react';
import { Search, ExternalLink, Copy, Check, Presentation, DollarSign, TestTube, BarChart3, Settings as SettingsIcon, FileText } from 'lucide-react';

interface PageInfo {
  route: string;
  title: string;
  description: string;
  category: 'pitch' | 'sales' | 'product' | 'test' | 'analytics' | 'admin' | 'utility';
  status: 'active' | 'demo' | 'experimental' | 'unused';
  highlights?: string[];
}

const allPages: PageInfo[] = [
  // INVESTOR/PITCH DECKS
  {
    route: '/pitch',
    title: 'AssetWorks Pitch Deck',
    description: 'Full investor pitch deck for AssetWorks (AI-Powered Financial Analytics Platform). 8 slides with password protection.',
    category: 'pitch',
    status: 'active',
    highlights: ['$38.5B TAM', 'Revenue Model', 'Password Protected']
  },
  {
    route: '/pitch-2',
    title: 'AI Cost Guardian Series A Investment Deck',
    description: 'Series A investment presentation. 11 slides covering market opportunity, competitive analysis, and $20M investment ask.',
    category: 'pitch',
    status: 'active',
    highlights: ['$31B Market', '$20M Ask', '$100M Valuation', 'Team Details']
  },
  {
    route: '/pitch-3',
    title: 'AI Cost Guardian Deep Market Intelligence',
    description: 'Advanced market intelligence with interactive data visualization. 8 slides with ROI metrics and financial projections.',
    category: 'pitch',
    status: 'active',
    highlights: ['$215.8B TAM by 2028', '2,847% ROI', 'Fortune 500 Case Study']
  },

  // SALES & MARKETING
  {
    route: '/sales',
    title: 'Sales Page',
    description: 'Sales-focused presentation page',
    category: 'sales',
    status: 'active'
  },
  {
    route: '/pricing',
    title: 'Pricing Page',
    description: 'Public pricing with 3 tiers: Hobby (Free), Pro ($20/user/mo), Team ($50/user/mo)',
    category: 'sales',
    status: 'active',
    highlights: ['Free Tier', 'Feature Matrix', 'FAQs']
  },
  {
    route: '/features',
    title: 'Features Page',
    description: 'Feature showcase: Real-time Dashboard, Advanced Analytics, Smart Alerts',
    category: 'sales',
    status: 'active'
  },
  {
    route: '/solutions/enterprise',
    title: 'Enterprise Solutions',
    description: 'Enterprise-grade security, compliance badges (SOC 2, GDPR, HIPAA, ISO 27001)',
    category: 'sales',
    status: 'active',
    highlights: ['87% Cost Reduction', '10M+ API Calls Daily', 'Compliance']
  },
  {
    route: '/solutions/startups',
    title: 'Startup Solutions',
    description: 'Solutions page tailored for startups',
    category: 'sales',
    status: 'active'
  },
  {
    route: '/solutions/developers',
    title: 'Developer Solutions',
    description: 'Solutions page tailored for developers',
    category: 'sales',
    status: 'active'
  },
  {
    route: '/',
    title: 'Landing/Home Page',
    description: 'Premium dark-themed landing: Hero, stats (40% savings, 50K users), testimonials, demo, enterprise architecture',
    category: 'sales',
    status: 'active',
    highlights: ['14-Day Free Trial', 'Enterprise CTOs', '$2.5M Cost Reduced']
  },

  // PRODUCT PAGES
  {
    route: '/aioptimise',
    title: 'AIOptimise Chat Interface',
    description: 'Core AI chat interface with multi-provider support and real-time cost optimization',
    category: 'product',
    status: 'active'
  },
  {
    route: '/dashboard',
    title: 'Dashboard',
    description: 'Main application dashboard',
    category: 'product',
    status: 'active'
  },
  {
    route: '/settings',
    title: 'Settings',
    description: 'User settings and configuration',
    category: 'product',
    status: 'active'
  },
  {
    route: '/settings/api-keys',
    title: 'API Keys Management',
    description: 'Manage API keys for AI providers',
    category: 'product',
    status: 'active'
  },
  {
    route: '/billing',
    title: 'Billing',
    description: 'Billing and subscription management',
    category: 'product',
    status: 'active'
  },

  // TEST & DEMO PAGES

  {
    route: '/design',
    title: 'Design System',
    description: 'Design system and component library',
    category: 'test',
    status: 'demo'
  },

  // ANALYTICS PAGES
  {
    route: '/analytics',
    title: 'Analytics Hub',
    description: 'Central analytics dashboard',
    category: 'analytics',
    status: 'active'
  },
  {
    route: '/analytics/providers',
    title: 'Provider Analytics',
    description: 'Analytics by AI provider',
    category: 'analytics',
    status: 'active'
  },
  {
    route: '/analytics/providers/v2',
    title: 'Provider Analytics v2',
    description: 'Updated version of provider analytics',
    category: 'analytics',
    status: 'experimental',
    highlights: ['V2 Experimental']
  },
  {
    route: '/analytics/usage',
    title: 'Usage Analytics',
    description: 'Usage tracking and analysis',
    category: 'analytics',
    status: 'active'
  },
  {
    route: '/analytics/usage/v2',
    title: 'Usage Analytics v2',
    description: 'Updated version of usage analytics',
    category: 'analytics',
    status: 'experimental',
    highlights: ['V2 Experimental']
  },
  {
    route: '/analytics/trends',
    title: 'Trends Analytics',
    description: 'Trend analysis and forecasting',
    category: 'analytics',
    status: 'active'
  },
  {
    route: '/analytics/trends/v2',
    title: 'Trends Analytics v2',
    description: 'Updated version of trends analytics',
    category: 'analytics',
    status: 'experimental',
    highlights: ['V2 Experimental']
  },

  // ADMIN & SPECIALIZED
  {
    route: '/super-admin',
    title: 'Super Admin',
    description: 'Super admin control panel',
    category: 'admin',
    status: 'active'
  },
  {
    route: '/super-admin/page-visibility',
    title: 'Page Visibility Control',
    description: 'Enable/disable pages globally for all users (super admin only)',
    category: 'admin',
    status: 'active',
    highlights: ['Super Admin Only', 'Global Control']
  },
  {
    route: '/executive',
    title: 'Executive Dashboard',
    description: 'Executive-level metrics and insights',
    category: 'admin',
    status: 'active'
  },
  {
    route: '/monitoring/dashboard',
    title: 'Monitoring Dashboard',
    description: 'System monitoring and health',
    category: 'admin',
    status: 'active'
  },


  // UTILITY PAGES
  {
    route: '/tech',
    title: 'Tech Stack',
    description: 'Technology stack information',
    category: 'utility',
    status: 'active'
  },
  {
    route: '/tech/whitepaper',
    title: 'Whitepaper',
    description: 'Technical whitepaper',
    category: 'utility',
    status: 'active'
  },
  {
    route: '/about',
    title: 'About',
    description: 'About AI Cost Guardian',
    category: 'utility',
    status: 'active'
  },
  {
    route: '/docs',
    title: 'Documentation',
    description: 'Product documentation',
    category: 'utility',
    status: 'active'
  },
  {
    route: '/release-notes',
    title: 'Release Notes',
    description: 'Product release notes',
    category: 'utility',
    status: 'active'
  },
  {
    route: '/release-notes/current',
    title: 'Current Release Notes',
    description: 'Latest release notes',
    category: 'utility',
    status: 'active'
  },
  {
    route: '/onboarding',
    title: 'Onboarding',
    description: 'User onboarding flow',
    category: 'utility',
    status: 'active'
  },
  {
    route: '/onboarding/api-setup',
    title: 'API Setup Onboarding',
    description: 'API configuration onboarding step',
    category: 'utility',
    status: 'active'
  },
  {
    route: '/onboarding/complete',
    title: 'Onboarding Complete',
    description: 'Onboarding completion page',
    category: 'utility',
    status: 'active'
  },
  {
    route: '/integrations',
    title: 'Integrations',
    description: 'Third-party integrations',
    category: 'utility',
    status: 'active'
  },
  {
    route: '/integrations/slack',
    title: 'Slack Integration',
    description: 'Slack integration setup',
    category: 'utility',
    status: 'active'
  },
  {
    route: '/budgets',
    title: 'Budget Management',
    description: 'AI spending budgets',
    category: 'utility',
    status: 'active'
  },
  {
    route: '/alerts',
    title: 'Alerts',
    description: 'Alert configuration and history',
    category: 'utility',
    status: 'active'
  },

  {
    route: '/ai-cost-calculator',
    title: 'Cost Calculator',
    description: 'AI cost estimation tool',
    category: 'utility',
    status: 'active'
  },
  {
    route: '/models',
    title: 'Models',
    description: 'AI model information',
    category: 'utility',
    status: 'active'
  },
  {
    route: '/resources',
    title: 'Resources',
    description: 'Learning resources',
    category: 'utility',
    status: 'active'
  },
  {
    route: '/security',
    title: 'Security',
    description: 'Security information',
    category: 'utility',
    status: 'active'
  },
  {
    route: '/upgrade',
    title: 'Upgrade',
    description: 'Upgrade to premium',
    category: 'utility',
    status: 'active'
  },
  // NEWLY ADDED PAGES
  {
    route: '/reports',
    title: 'Reports',
    description: 'Generate and download usage, cost, and analytics reports in CSV, XLSX, or PDF format',
    category: 'product',
    status: 'active',
    highlights: ['CSV Export', 'XLSX Export', 'Custom Date Range']
  },
  {
    route: '/userjourney',
    title: 'User Journey',
    description: 'Interactive 6-step walkthrough of the product features',
    category: 'sales',
    status: 'active',
    highlights: ['Interactive', 'Step-by-Step', 'Mock UIs']
  },
  {
    route: '/why',
    title: 'Why AICostGuardian',
    description: 'Value proposition page explaining the AI cost problem and solution with industry stats',
    category: 'sales',
    status: 'active',
    highlights: ['Cost Calculator', 'Industry Stats', 'Scroll Animations']
  },
  {
    route: '/departments',
    title: 'Departments',
    description: 'Create and manage organization departments with budget tracking',
    category: 'product',
    status: 'active',
    highlights: ['Department Templates', 'Budget Limits']
  },
  {
    route: '/use',
    title: 'Tutorials Hub',
    description: 'Central hub for all product tutorials and guides',
    category: 'utility',
    status: 'active'
  },
  {
    route: '/organization/members',
    title: 'Organization Members',
    description: 'View and manage organization team members',
    category: 'admin',
    status: 'active'
  },
  {
    route: '/organization/members/invite',
    title: 'Invite Members',
    description: 'Invite new members to your organization with role and department assignment',
    category: 'admin',
    status: 'active'
  },
  {
    route: '/sustainability-impact',
    title: 'Sustainability Impact',
    description: 'Track carbon footprint and environmental impact of AI usage',
    category: 'analytics',
    status: 'active',
    highlights: ['CO2 Tracking', 'Green Metrics']
  },
  {
    route: '/notifications',
    title: 'Notifications',
    description: 'View and manage all notifications and alerts',
    category: 'product',
    status: 'active'
  },
  {
    route: '/marketplace',
    title: 'Marketplace',
    description: 'Browse and install integrations and add-ons',
    category: 'product',
    status: 'active'
  },
  {
    route: '/usage',
    title: 'Usage Dashboard',
    description: 'Detailed usage statistics and token consumption',
    category: 'analytics',
    status: 'active'
  },
  {
    route: '/usage-logs',
    title: 'Usage Logs',
    description: 'Detailed logs of all API usage with filtering',
    category: 'analytics',
    status: 'active'
  },
  {
    route: '/optimization',
    title: 'Optimization',
    description: 'AI-powered cost optimization recommendations',
    category: 'product',
    status: 'active'
  },
];

const categoryConfig = {
  pitch: { label: 'Investor Pitches', color: 'bg-purple-500', icon: Presentation },
  sales: { label: 'Sales & Marketing', color: 'bg-blue-500', icon: DollarSign },
  product: { label: 'Core Product', color: 'bg-green-500', icon: BarChart3 },
  test: { label: 'Test & Demo', color: 'bg-yellow-500', icon: TestTube },
  analytics: { label: 'Analytics', color: 'bg-indigo-500', icon: BarChart3 },
  admin: { label: 'Admin & Teams', color: 'bg-red-500', icon: SettingsIcon },
  utility: { label: 'Utility Pages', color: 'bg-gray-500', icon: FileText },
};

const statusConfig = {
  active: { label: 'Active', color: 'bg-green-600', textColor: 'text-green-300' },
  demo: { label: 'Demo/Test', color: 'bg-yellow-600', textColor: 'text-yellow-300' },
  experimental: { label: 'Experimental', color: 'bg-orange-600', textColor: 'text-orange-300' },
  unused: { label: 'Unused', color: 'bg-gray-600', textColor: 'text-gray-300' },
};

export default function PageInventoryPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [copiedRoute, setCopiedRoute] = useState<string | null>(null);

  const filteredPages = useMemo(() => {
    return allPages.filter(page => {
      const matchesSearch = searchQuery === '' ||
        page.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        page.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        page.route.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory = !selectedCategory || page.category === selectedCategory;
      const matchesStatus = !selectedStatus || page.status === selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [searchQuery, selectedCategory, selectedStatus]);

  const pagesByCategory = useMemo(() => {
    const grouped: Record<string, PageInfo[]> = {};
    filteredPages.forEach(page => {
      if (!grouped[page.category]) {
        grouped[page.category] = [];
      }
      grouped[page.category].push(page);
    });
    return grouped;
  }, [filteredPages]);

  const copyToClipboard = (route: string) => {
    const fullUrl = `${window.location.origin}${route}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedRoute(route);
    setTimeout(() => setCopiedRoute(null), 2000);
  };

  const stats = {
    total: allPages.length,
    pitch: allPages.filter(p => p.category === 'pitch').length,
    sales: allPages.filter(p => p.category === 'sales').length,
    test: allPages.filter(p => p.status === 'demo').length,
    experimental: allPages.filter(p => p.status === 'experimental').length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
      {/* Header */}
      <div className="border-b border-gray-700 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Page Inventory Hub
              </h1>
              <p className="text-gray-400 mt-1">AI Cost Guardian - Centralized Navigation for All Pages</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-400">{stats.total}</div>
              <div className="text-xs text-gray-400">Total Pages</div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg p-3">
              <div className="text-2xl font-bold text-purple-400">{stats.pitch}</div>
              <div className="text-xs text-purple-300">Investor Pitches</div>
            </div>
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3">
              <div className="text-2xl font-bold text-blue-400">{stats.sales}</div>
              <div className="text-xs text-blue-300">Sales Pages</div>
            </div>
            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
              <div className="text-2xl font-bold text-yellow-400">{stats.test}</div>
              <div className="text-xs text-yellow-300">Test/Demo</div>
            </div>
            <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-3">
              <div className="text-2xl font-bold text-orange-400">{stats.experimental}</div>
              <div className="text-xs text-orange-300">Experimental</div>
            </div>
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3">
              <div className="text-2xl font-bold text-green-400">{filteredPages.length}</div>
              <div className="text-xs text-green-300">Filtered Results</div>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search pages by title, description, or route..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:border-blue-500 text-white placeholder-gray-400"
              />
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory || ''}
              onChange={(e) => setSelectedCategory(e.target.value || null)}
              className="px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:border-blue-500 text-white"
            >
              <option value="">All Categories</option>
              {Object.entries(categoryConfig).map(([key, config]) => (
                <option key={key} value={key}>
                  {config.label}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatus || ''}
              onChange={(e) => setSelectedStatus(e.target.value || null)}
              className="px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:border-blue-500 text-white"
            >
              <option value="">All Statuses</option>
              {Object.entries(statusConfig).map(([key, config]) => (
                <option key={key} value={key}>
                  {config.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Page List */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {Object.entries(pagesByCategory).map(([category, pages]) => {
          const config = categoryConfig[category as keyof typeof categoryConfig];
          const IconComponent = config.icon;

          return (
            <div key={category} className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-8 h-8 rounded-lg ${config.color} flex items-center justify-center`}>
                  <IconComponent className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-2xl font-bold">{config.label}</h2>
                <span className="text-gray-400">({pages.length})</span>
              </div>

              <div className="grid gap-4">
                {pages.map((page) => (
                  <div
                    key={page.route}
                    className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 hover:border-gray-600 transition-all hover:shadow-lg hover:shadow-blue-500/10"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-white">{page.title}</h3>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${statusConfig[page.status].color} ${statusConfig[page.status].textColor}`}>
                            {statusConfig[page.status].label}
                          </span>
                        </div>
                        <p className="text-gray-400 text-sm mb-2">{page.description}</p>
                        <div className="flex items-center gap-2 text-xs text-blue-400 font-mono">
                          <code className="bg-gray-900/50 px-2 py-1 rounded">{page.route}</code>
                        </div>
                        {page.highlights && page.highlights.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-3">
                            {page.highlights.map((highlight, idx) => (
                              <span key={idx} className="px-2 py-1 bg-blue-500/10 border border-blue-500/20 rounded text-xs text-blue-300">
                                {highlight}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col gap-2">
                        <a
                          href={page.route}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap"
                        >
                          Visit <ExternalLink className="w-4 h-4" />
                        </a>
                        <button
                          onClick={() => copyToClipboard(page.route)}
                          className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap"
                        >
                          {copiedRoute === page.route ? (
                            <>
                              Copied! <Check className="w-4 h-4 text-green-400" />
                            </>
                          ) : (
                            <>
                              Copy <Copy className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {filteredPages.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-300 mb-2">No pages found</h3>
            <p className="text-gray-400">Try adjusting your search or filters</p>
          </div>
        )}
      </div>
    </div>
  );
}
