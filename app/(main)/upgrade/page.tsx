'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import AuthWrapper from '@/components/AuthWrapper'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Check, Zap, Shield, Users, BarChart3, Settings, ArrowLeft, Sparkles, Crown, Building2 } from 'lucide-react'
import Link from 'next/link'
import { motion } from 'framer-motion'

const PRICING_PLANS = [
  {
    id: 'free',
    name: 'Starter',
    price: 0,
    billing: 'Forever',
    description: 'Perfect for individual developers and hobbyists.',
    icon: Sparkles,
    features: [
      '1 User Seat',
      'Track up to $500/mo AI spend',
      '3 AI Provider Integrations',
      '7-day Data Retention',
      'Basic Cost Analytics',
      'Community Support'
    ],
    limitations: [
      'No Team Collaboration',
      'Limited Export Options',
      'No Custom Alerts'
    ],
    popular: false,
    buttonText: 'Current Plan',
    buttonVariant: 'outline' as const
  },
  {
    id: 'pro',
    name: 'Pro License',
    price: 29,
    billing: 'per user / month',
    description: 'For professional developers and consultants.',
    icon: Zap,
    features: [
      'Up to 5 User Seats',
      'Track up to $5,000/mo AI spend',
      'Unlimited AI Providers',
      '90-day Data Retention',
      'Advanced Analytics & Alerts',
      'Email Support',
      'Export Reports (PDF/CSV)'
    ],
    limitations: [],
    popular: true,
    buttonText: 'Purchase License',
    buttonVariant: 'default' as const
  },
  {
    id: 'enterprise',
    name: 'Team License',
    price: 79,
    billing: 'per user / month',
    description: 'For startups and growing agencies.',
    icon: Building2,
    features: [
      'Unlimited User Seats',
      'Track up to $50,000/mo AI spend',
      'Everything in Pro',
      '1-year Data Retention',
      'Priority 24/7 Support',
      'RBAC & Team Management',
      'SSO Enforcement',
      'Custom Rate Limits'
    ],
    limitations: [],
    popular: false,
    buttonText: 'Contact Sales',
    buttonVariant: 'outline' as const
  }
]

function UpgradeContent() {
  const { data: session } = useSession()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState<string | null>(null)
  const currentPlan = 'free' // This would come from user's subscription status

  const handleUpgrade = async (planId: string) => {
    setIsLoading(planId)

    try {
      if (planId === 'enterprise') {
        window.open('mailto:sales@ai-credit-tracker.com?subject=Enterprise Plan Inquiry', '_blank')
        setIsLoading(null)
        return
      }

      if (planId === 'free') {
        setIsLoading(null)
        return
      }

      // Call the upgrade API
      const response = await fetch('/api/subscription/upgrade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId })
      })

      const result = await response.json()

      if (response.ok && result.success) {
        // Need to import toast or use alert fallback
        // Assuming toast is available globally or we use alert for now to match original
        alert(`🎉 Successfully upgraded to ${planId.toUpperCase()} plan!\n\nYou can now add unlimited admin API keys and access all Pro features.`)
        router.push('/settings?upgraded=true')
      } else {
        throw new Error(result.error || 'Upgrade failed')
      }

    } catch (error) {
      console.error('Upgrade failed:', error)
      alert(`Upgrade failed: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`)
    } finally {
      setIsLoading(null)
    }
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black text-white selection:bg-purple-500/30">
      {/* Background Ambience */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-900/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-900/20 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center justify-center mb-8">
            <Link href="/settings">
              <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white hover:bg-white/10">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Settings
              </Button>
            </Link>
          </div>

          <Badge className="mb-4 bg-gradient-to-r from-purple-500/20 to-blue-500/20 text-purple-300 border-purple-500/30 px-4 py-1.5 text-sm">
            <Sparkles className="w-3 h-3 mr-2 inline" />
            Unlock Full Potential
          </Badge>

          <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-gray-400 mb-6">
            Upgrade Your Experience
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
            Choose the plan that fits your needs. Scale your AI operations with enterprise-grade monitoring, security, and analytics.
          </p>
        </motion.div>

        {/* Feature Highlight Alert */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-12"
        >
          <Alert className="border-purple-500/30 bg-purple-500/10 max-w-4xl mx-auto backdrop-blur-sm">
            <Zap className="h-4 w-4 text-purple-400" />
            <AlertDescription className="text-purple-200">
              <strong className="text-purple-300">Pro Feature Required:</strong> Adding unlimited admin keys requires a Pro subscription.
              Upgrade now to remove limits and unlock advanced collaboration.
            </AlertDescription>
          </Alert>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-20 relative">
          {PRICING_PLANS.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + (index * 0.1) }}
            >
              <Card
                className={`relative h-full flex flex-col bg-white dark:bg-gray-900/50 backdrop-blur-xl shadow-sm dark:shadow-none border-gray-800 hover:border-gray-200 dark:border-gray-700 transition-all duration-300 ${plan.popular ? 'border-purple-500/50 hover:border-purple-500 shadow-lg shadow-purple-500/10 scale-105 z-10 ring-1 ring-purple-500/50' : ''
                  }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-gradient-to-r from-purple-600 to-blue-600 text-white border-0 px-4 py-1 shadow-lg">
                      Most Popular
                    </Badge>
                  </div>
                )}

                {currentPlan === plan.id && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-green-600/90 text-white border-0 px-4 py-1 shadow-lg">
                      Current Plan
                    </Badge>
                  </div>
                )}

                <CardHeader className="text-center pb-8 pt-8">
                  <div className={`mx-auto p-3 rounded-2xl w-14 h-14 flex items-center justify-center mb-4 ${plan.id === 'pro' ? 'bg-purple-500/20 text-purple-400' :
                    plan.id === 'enterprise' ? 'bg-blue-500/20 text-blue-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'
                    }`}>
                    <plan.icon className="w-7 h-7" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">{plan.name}</CardTitle>
                  <div className="mt-4 flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-bold text-gray-900 dark:text-white">${plan.price}</span>
                    <span className="text-gray-500">{plan.billing}</span>
                  </div>
                  <CardDescription className="mt-4 text-gray-400 text-sm h-10">
                    {plan.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col pt-0">
                  <div className="flex-1 space-y-4 mb-8">
                    <div className="space-y-3">
                      <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-4">Features</div>
                      {plan.features.map((feature, index) => (
                        <div key={index} className="flex items-start text-sm text-gray-700 dark:text-gray-300">
                          <Check className="h-4 w-4 text-green-400 mr-3 mt-0.5 flex-shrink-0" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>

                    {plan.limitations.length > 0 && (
                      <div className="pt-4 mt-4 border-t border-gray-800">
                        <div className="space-y-2">
                          {plan.limitations.map((limitation, index) => (
                            <div key={index} className="flex items-start text-sm text-gray-500">
                              <div className="h-1.5 w-1.5 rounded-full bg-gray-600 mr-3 mt-1.5 flex-shrink-0" />
                              <span>{limitation}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <Button
                    onClick={() => handleUpgrade(plan.id)}
                    disabled={isLoading === plan.id || currentPlan === plan.id}
                    variant={plan.buttonVariant === 'default' ? 'default' : 'outline'}
                    className={`w-full py-6 text-base font-semibold transition-all ${plan.popular
                      ? 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white border-0 shadow-lg shadow-purple-900/20'
                      : currentPlan === plan.id
                        ? 'bg-green-600 hover:bg-green-700 text-white border-0'
                        : 'border-gray-200 dark:border-gray-700 text-gray-300 hover:bg-gray-100 dark:bg-gray-800 hover:text-white'
                      }`}
                  >
                    {isLoading === plan.id ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Processing...
                      </div>
                    ) : (
                      plan.buttonText
                    )}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Feature Comparison Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-20"
        >
          <Card className="bg-gray-900/30 backdrop-blur border-gray-800 overflow-hidden">
            <CardHeader className="text-center border-b border-gray-800 bg-gray-900/50">
              <CardTitle className="text-2xl text-gray-900 dark:text-white">Compare Plans</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400">Detailed feature breakdown</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-900/50 text-gray-400 font-medium">
                    <tr>
                      <th className="py-4 px-6">Features</th>
                      <th className="text-center py-4 px-6">Free</th>
                      <th className="text-center py-4 px-6 text-purple-400">Pro</th>
                      <th className="text-center py-4 px-6">Enterprise</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800 text-gray-700 dark:text-gray-300">
                    <tr className="hover:bg-gray-800/30 transition-colors">
                      <td className="py-4 px-6 font-medium">Admin API Keys</td>
                      <td className="text-center py-4 px-6">1 key</td>
                      <td className="text-center py-4 px-6 text-green-400 font-bold">Unlimited</td>
                      <td className="text-center py-4 px-6 text-green-400 font-bold">Unlimited</td>
                    </tr>
                    <tr className="hover:bg-gray-800/30 transition-colors">
                      <td className="py-4 px-6 font-medium">Team Members</td>
                      <td className="text-center py-4 px-6">1 user</td>
                      <td className="text-center py-4 px-6">Up to 5</td>
                      <td className="text-center py-4 px-6 text-green-400 font-bold">Unlimited</td>
                    </tr>
                    <tr className="hover:bg-gray-800/30 transition-colors">
                      <td className="py-4 px-6 font-medium">Usage History</td>
                      <td className="text-center py-4 px-6">30 days</td>
                      <td className="text-center py-4 px-6 text-green-400">Unlimited</td>
                      <td className="text-center py-4 px-6 text-green-400">Unlimited</td>
                    </tr>
                    <tr className="hover:bg-gray-800/30 transition-colors">
                      <td className="py-4 px-6 font-medium">Advanced Analytics</td>
                      <td className="text-center py-4 px-6 border-l border-gray-800/50"><span className="opacity-30">Basic</span></td>
                      <td className="text-center py-4 px-6 text-green-400">Included</td>
                      <td className="text-center py-4 px-6 text-green-400">Included</td>
                    </tr>
                    <tr className="hover:bg-gray-800/30 transition-colors">
                      <td className="py-4 px-6 font-medium">SSO & Security</td>
                      <td className="text-center py-4 px-6 text-gray-600">-</td>
                      <td className="text-center py-4 px-6 text-gray-600">-</td>
                      <td className="text-center py-4 px-6 text-green-400">Included</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* FAQ Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h2 className="text-2xl font-bold text-white mb-10">Frequently Asked Questions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left max-w-5xl mx-auto">
            {[
              { q: "Can I cancel anytime?", a: "Yes! You can cancel your subscription at any time. You'll continue to have access to Pro features until the end of your billing cycle." },
              { q: "What payment methods do you accept?", a: "We accept all major credit cards via Stripe. For Enterprise plans, we also support bank transfers." },
              { q: "Is there a free trial for Pro?", a: "Yes! We offer a 14-day free trial for all Pro features. You won't be charged until the trial ends." },
              { q: "Do you offer refunds?", a: "We offer a 30-day money-back guarantee. If you're not satisfied, we'll refund your purchase in full, no questions asked." }
            ].map((faq, i) => (
              <div key={i} className="bg-gray-900/30 border border-gray-200 dark:border-gray-800 p-6 rounded-xl hover:bg-gray-900/50 transition-colors">
                <h4 className="font-semibold text-white mb-2 text-lg">{faq.q}</h4>
                <p className="text-sm text-gray-400 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default function UpgradePage() {
  return (
    <AuthWrapper>
      <UpgradeContent />
    </AuthWrapper>
  )
}