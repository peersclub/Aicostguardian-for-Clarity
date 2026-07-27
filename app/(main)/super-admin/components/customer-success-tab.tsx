'use client'

import { useState, useEffect } from 'react'
import { AlertTriangle, TrendingUp, Users, DollarSign, Activity, Clock, Target, AlertCircle, CheckCircle, Star, ArrowUp, ArrowDown, Minus } from 'lucide-react'

interface AtRiskOrg {
  id: string
  name: string
  domain: string | null
  subscription: string
  riskScore: number
  severity: 'low' | 'medium' | 'high' | 'critical'
  reasons: string[]
  recommendations: string[]
  usageTrend: {
    current: number
    previous: number
    percentChange: number
  }
  lastActivity: string | null
}

interface HealthOrg {
  id: string
  name: string
  subscription: string
  healthScore: number
  healthLevel: 'excellent' | 'good' | 'fair' | 'poor' | 'critical'
  trend: 'improving' | 'stable' | 'declining'
  alerts: string[]
}

interface Trial {
  organization: {
    id: string
    name: string
    domain: string | null
  }
  startDate: string
  daysActive: number
  status: 'active' | 'expiring' | 'expired'
  usage: {
    totalCost: number
    totalRequests: number
  }
  userCount: number
  engagementScore: number
  conversionLikelihood: 'high' | 'medium' | 'low'
  recommendations: string[]
}

interface UpsellOpportunity {
  organization: {
    id: string
    name: string
    currentPlan: string
  }
  signals: string[]
  recommendedPlan: string
  projectedRevenue: number
  confidence: 'high' | 'medium' | 'low'
  nextSteps: string[]
}

export default function CustomerSuccessTab() {
  const [activeSection, setActiveSection] = useState<'at-risk' | 'health' | 'trials' | 'upsell'>('at-risk')
  const [atRiskOrgs, setAtRiskOrgs] = useState<AtRiskOrg[]>([])
  const [healthOrgs, setHealthOrgs] = useState<HealthOrg[]>([])
  const [trials, setTrials] = useState<Trial[]>([])
  const [upsellOpps, setUpsellOpps] = useState<UpsellOpportunity[]>([])
  const [loading, setLoading] = useState(true)

  // Summary stats
  const [stats, setStats] = useState({
    atRisk: 0,
    trials: 0,
    upsells: 0,
    avgHealth: 0
  })

  useEffect(() => {
    loadCustomerSuccessData()
  }, [])

  const loadCustomerSuccessData = async () => {
    try {
      setLoading(true)

      // Load all data in parallel
      const [atRiskRes, healthRes, overviewRes] = await Promise.all([
        fetch('/api/super-admin/customer-success/at-risk'),
        fetch('/api/super-admin/customer-success/health'),
        fetch('/api/super-admin/customer-success/overview')
      ])

      if (atRiskRes.ok) {
        const data = await atRiskRes.json()
        setAtRiskOrgs(data.organizations || [])
        setStats(prev => ({ ...prev, atRisk: data.summary?.total || 0 }))
      }

      if (healthRes.ok) {
        const data = await healthRes.json()
        setHealthOrgs(data.organizations || [])
        setStats(prev => ({ ...prev, avgHealth: data.summary?.avgHealthScore || 0 }))
      }

      if (overviewRes.ok) {
        const data = await overviewRes.json()
        setTrials(data.trials?.data || [])
        setUpsellOpps(data.upsell?.opportunities || [])
        setStats(prev => ({
          ...prev,
          trials: data.trials?.summary?.activeTrials || 0,
          upsells: data.upsell?.summary?.totalOpportunities || 0
        }))
      }

    } catch (error) {
      console.error('Failed to load customer success data:', error)
    } finally {
      setLoading(false)
    }
  }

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
      minimumFractionDigits: 0
    }).format(amount)
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num)
  }

  const getSeverityColor = (severity: string) => {
    const colors = {
      critical: 'bg-red-500/20 text-red-400 border-red-500/30',
      high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
      medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      low: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      excellent: 'bg-green-500/20 text-green-400 border-green-500/30',
      good: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      fair: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      poor: 'bg-orange-500/20 text-orange-400 border-orange-500/30'
    }
    return colors[severity as keyof typeof colors] || 'bg-gray-500/20 text-gray-400 border-gray-500/30'
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving':
        return <ArrowUp className="w-4 h-4 text-green-400" />
      case 'declining':
        return <ArrowDown className="w-4 h-4 text-red-400" />
      default:
        return <Minus className="w-4 h-4 text-gray-400" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Activity className="w-8 h-8 text-indigo-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading customer success data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white">Customer Success</h2>
        <p className="text-sm text-gray-400 mt-1">
          Proactive customer management and retention insights
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-400">At Risk</div>
              <div className="text-3xl font-bold text-red-400 mt-1">{stats.atRisk}</div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-400">Active Trials</div>
              <div className="text-3xl font-bold text-blue-400 mt-1">{stats.trials}</div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
              <Clock className="w-6 h-6 text-blue-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-400">Upsell Opportunities</div>
              <div className="text-3xl font-bold text-green-400 mt-1">{stats.upsells}</div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-400">Avg Health Score</div>
              <div className="text-3xl font-bold text-indigo-400 mt-1">{stats.avgHealth}</div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center">
              <Activity className="w-6 h-6 text-indigo-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex gap-2 border-b border-gray-700">
        <button
          onClick={() => setActiveSection('at-risk')}
          className={`px-4 py-3 font-medium transition-colors border-b-2 ${
            activeSection === 'at-risk'
              ? 'border-red-500 text-white'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          ⚠️ At Risk ({atRiskOrgs.length})
        </button>
        <button
          onClick={() => setActiveSection('health')}
          className={`px-4 py-3 font-medium transition-colors border-b-2 ${
            activeSection === 'health'
              ? 'border-indigo-500 text-white'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          💚 Health Scores
        </button>
        <button
          onClick={() => setActiveSection('trials')}
          className={`px-4 py-3 font-medium transition-colors border-b-2 ${
            activeSection === 'trials'
              ? 'border-blue-500 text-white'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          🧪 Trials ({trials.length})
        </button>
        <button
          onClick={() => setActiveSection('upsell')}
          className={`px-4 py-3 font-medium transition-colors border-b-2 ${
            activeSection === 'upsell'
              ? 'border-green-500 text-white'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          📈 Upsell ({upsellOpps.length})
        </button>
      </div>

      {/* At-Risk Organizations */}
      {activeSection === 'at-risk' && (
        <div className="space-y-4">
          {atRiskOrgs.length === 0 ? (
            <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 p-12 text-center">
              <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">No Organizations at Risk</h3>
              <p className="text-gray-400">All customers are healthy - great job!</p>
            </div>
          ) : (
            atRiskOrgs.map((org) => (
              <div
                key={org.id}
                className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-white">{org.name}</h3>
                    <p className="text-sm text-gray-400">{org.domain || 'No domain'}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-400">Risk Score</div>
                    <div className="text-2xl font-bold text-red-400">{org.riskScore}/100</div>
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border mt-2 ${getSeverityColor(org.severity)}`}>
                      {org.severity.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Risk Reasons */}
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-gray-300 mb-2">Risk Factors:</h4>
                  <ul className="space-y-1">
                    {org.reasons.map((reason, idx) => (
                      <li key={idx} className="text-sm text-gray-400 flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Usage Trend */}
                <div className="grid grid-cols-2 gap-4 mb-4 p-4 bg-gray-800/50 rounded-xl">
                  <div>
                    <div className="text-xs text-gray-400">Current Usage</div>
                    <div className="text-lg font-bold text-white">{formatNumber(org.usageTrend.current)} requests</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">Change vs Last Month</div>
                    <div className={`text-lg font-bold ${org.usageTrend.percentChange < 0 ? 'text-red-400' : 'text-green-400'}`}>
                      {org.usageTrend.percentChange > 0 ? '+' : ''}{org.usageTrend.percentChange.toFixed(1)}%
                    </div>
                  </div>
                </div>

                {/* Recommendations */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-300 mb-2">Recommended Actions:</h4>
                  <div className="space-y-2">
                    {org.recommendations.map((rec, idx) => (
                      <div key={idx} className="text-sm text-indigo-400 flex items-start gap-2">
                        <Target className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span>{rec}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Health Scores */}
      {activeSection === 'health' && (
        <div className="space-y-4">
          {healthOrgs.slice(0, 20).map((org) => (
            <div
              key={org.id}
              className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 p-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-semibold text-white">{org.name}</h3>
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${getSeverityColor(org.healthLevel)}`}>
                      {org.healthLevel.toUpperCase()}
                    </span>
                    <div className="flex items-center gap-1">
                      {getTrendIcon(org.trend)}
                      <span className="text-xs text-gray-400 capitalize">{org.trend}</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-400 mt-1">{org.subscription}</p>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-400">Health Score</div>
                  <div className={`text-3xl font-bold ${
                    org.healthScore >= 70 ? 'text-green-400' :
                    org.healthScore >= 50 ? 'text-yellow-400' :
                    'text-red-400'
                  }`}>
                    {org.healthScore}
                  </div>
                </div>
              </div>

              {/* Alerts */}
              {org.alerts.length > 0 && (
                <div className="mt-4 space-y-2">
                  {org.alerts.map((alert, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-sm text-orange-400">
                      <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span>{alert}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Trials */}
      {activeSection === 'trials' && (
        <div className="space-y-4">
          {trials.length === 0 ? (
            <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 p-12 text-center">
              <Users className="w-12 h-12 text-blue-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">No Active Trials</h3>
              <p className="text-gray-400">No trial organizations in the last 30 days</p>
            </div>
          ) : (
            trials.map((trial) => (
              <div
                key={trial.organization.id}
                className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-white">{trial.organization.name}</h3>
                    <p className="text-sm text-gray-400">{trial.organization.domain || 'No domain'}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-400">Day {trial.daysActive} of 30</div>
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border mt-1 ${
                      trial.status === 'active' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' :
                      trial.status === 'expiring' ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' :
                      'bg-gray-500/20 text-gray-400 border-gray-500/30'
                    }`}>
                      {trial.status.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Trial Stats */}
                <div className="grid grid-cols-3 gap-4 mb-4 p-4 bg-gray-800/50 rounded-xl">
                  <div>
                    <div className="text-xs text-gray-400">Requests</div>
                    <div className="text-lg font-bold text-white">{formatNumber(trial.usage.totalRequests)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">Users</div>
                    <div className="text-lg font-bold text-white">{trial.userCount}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">Engagement</div>
                    <div className="text-lg font-bold text-indigo-400">{trial.engagementScore}/100</div>
                  </div>
                </div>

                {/* Conversion Likelihood */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-400">Conversion Likelihood:</span>
                    <span className={`text-sm font-semibold ${
                      trial.conversionLikelihood === 'high' ? 'text-green-400' :
                      trial.conversionLikelihood === 'medium' ? 'text-yellow-400' :
                      'text-red-400'
                    }`}>
                      {trial.conversionLikelihood.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Recommendations */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-300 mb-2">Recommended Actions:</h4>
                  <div className="space-y-1">
                    {trial.recommendations.map((rec, idx) => (
                      <div key={idx} className="text-sm text-indigo-400 flex items-start gap-2">
                        <Target className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span>{rec}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Upsell Opportunities */}
      {activeSection === 'upsell' && (
        <div className="space-y-4">
          {upsellOpps.length === 0 ? (
            <div className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 p-12 text-center">
              <Star className="w-12 h-12 text-green-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">No Immediate Opportunities</h3>
              <p className="text-gray-400">Continue monitoring for upsell signals</p>
            </div>
          ) : (
            upsellOpps.map((opp) => (
              <div
                key={opp.organization.id}
                className="bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none rounded-2xl border border-gray-700 p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-white">{opp.organization.name}</h3>
                    <p className="text-sm text-gray-400">Current Plan: {opp.organization.currentPlan}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-400">Projected MRR</div>
                    <div className="text-2xl font-bold text-green-400">+{formatCurrency(opp.projectedRevenue)}</div>
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border mt-2 ${
                      opp.confidence === 'high' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                      opp.confidence === 'medium' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
                      'bg-blue-500/20 text-blue-400 border-blue-500/30'
                    }`}>
                      {opp.confidence.toUpperCase()} CONFIDENCE
                    </span>
                  </div>
                </div>

                {/* Recommended Plan */}
                <div className="mb-4 p-4 bg-green-500/10 border border-green-500/30 rounded-xl">
                  <div className="text-sm text-gray-400">Recommended Upgrade:</div>
                  <div className="text-xl font-bold text-green-400">{opp.recommendedPlan}</div>
                </div>

                {/* Signals */}
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-gray-300 mb-2">Upsell Signals:</h4>
                  <ul className="space-y-1">
                    {opp.signals.map((signal, idx) => (
                      <li key={idx} className="text-sm text-gray-400 flex items-start gap-2">
                        <TrendingUp className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                        <span>{signal}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Next Steps */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-300 mb-2">Next Steps:</h4>
                  <div className="space-y-1">
                    {opp.nextSteps.map((step, idx) => (
                      <div key={idx} className="text-sm text-indigo-400 flex items-start gap-2">
                        <Target className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
