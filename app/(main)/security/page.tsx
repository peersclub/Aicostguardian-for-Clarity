import Image from 'next/image'
import {
  Shield,
  Key,
  Lock,
  Users,
  Server,
  Globe,
  CheckCircle,
  Clock,
  ArrowRight,
  ShieldCheck,
  Fingerprint,
  Database,
  Activity
} from 'lucide-react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

// Real feature statuses - what's actually built vs planned
const SECURITY_FEATURES = [
  {
    category: 'Authentication & Access',
    icon: Key,
    features: [
      { title: 'OAuth 2.0 Sign-In', description: 'Google, GitHub, and email authentication via NextAuth.js', status: 'active' },
      { title: 'Session Management', description: 'JWT-based sessions with automatic refresh', status: 'active' },
      { title: 'Role-Based Access Control', description: 'Admin, Manager, User roles with granular permissions', status: 'active' },
      { title: 'Multi-Factor Authentication', description: 'TOTP authenticator app support', status: 'planned' },
      { title: 'SSO (SAML/OIDC)', description: 'Enterprise identity provider integration', status: 'planned' },
    ]
  },
  {
    category: 'Data Protection',
    icon: Lock,
    features: [
      { title: 'HTTPS Encryption', description: 'All traffic encrypted with TLS 1.3', status: 'active' },
      { title: 'API Key Encryption', description: 'Keys encrypted at rest with AES-256', status: 'active' },
      { title: 'Database Encryption', description: 'PostgreSQL with encrypted connections', status: 'active' },
      { title: 'Zero-Knowledge Architecture', description: 'Client-side encryption for sensitive data', status: 'planned' },
      { title: 'Data Residency Controls', description: 'Regional data storage options', status: 'planned' },
    ]
  },
  {
    category: 'Monitoring & Audit',
    icon: Activity,
    features: [
      { title: 'Audit Logging', description: 'All user actions logged for compliance', status: 'active' },
      { title: 'Usage Analytics', description: 'Real-time dashboards and reports', status: 'active' },
      { title: 'Alert System', description: 'Budget and anomaly alerts', status: 'active' },
      { title: 'SIEM Integration', description: 'Export logs to external security tools', status: 'planned' },
      { title: 'Real-time Threat Detection', description: 'AI-powered anomaly detection', status: 'planned' },
    ]
  },
  {
    category: 'Infrastructure',
    icon: Server,
    features: [
      { title: 'Vercel Edge Network', description: 'Global CDN with DDoS protection', status: 'active' },
      { title: 'PostgreSQL on Neon', description: 'Managed database with backups', status: 'active' },
      { title: 'Environment Isolation', description: 'Separate dev, staging, production', status: 'active' },
      { title: 'SOC 2 Type II', description: 'Full compliance certification', status: 'in-progress' },
      { title: 'ISO 27001', description: 'Information security management', status: 'planned' },
    ]
  }
]

const COMPLIANCE_STATUS = [
  { name: 'GDPR', status: 'compliant', description: 'Data protection and privacy rights' },
  { name: 'CCPA', status: 'compliant', description: 'California consumer privacy' },
  { name: 'SOC 2 Type II', status: 'in-progress', description: 'Security and availability controls' },
  { name: 'HIPAA', status: 'planned', description: 'Healthcare data protection' },
  { name: 'ISO 27001', status: 'planned', description: 'Information security management' },
]

export default function SecurityPage() {
  const activeCount = SECURITY_FEATURES.flatMap(c => c.features).filter(f => f.status === 'active').length
  const totalCount = SECURITY_FEATURES.flatMap(c => c.features).length

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
      case 'compliant':
        return <Badge variant="default" className="bg-green-500/10 text-green-500 border-green-500/20"><CheckCircle className="w-3 h-3 mr-1" />Active</Badge>
      case 'in-progress':
        return <Badge variant="secondary" className="bg-amber-500/10 text-amber-500 border-amber-500/20"><Clock className="w-3 h-3 mr-1" />In Progress</Badge>
      default:
        return <Badge variant="outline"><Clock className="w-3 h-3 mr-1" />Planned</Badge>
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-violet-950 to-gray-900">
      {/* Hero */}
      <section className="relative text-white py-20 overflow-hidden">
        {/* Background blur elements */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-violet-500/30 rounded-full blur-[120px]" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-[150px]" />

        <div className="relative container mx-auto px-4 max-w-7xl">
          <div className="max-w-3xl">
            <Badge variant="outline" className="mb-6 bg-green-500/20 border-green-500/30 text-green-400 backdrop-blur-sm">
              <ShieldCheck className="w-4 h-4 mr-2" />
              {activeCount} of {totalCount} security features active
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Security at AICostGuardian
            </h1>
            <p className="text-xl text-gray-300 mb-8">
              We protect your API keys, usage data, and organization information with industry-standard security practices. Here's exactly what we have built and what's on our roadmap.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button asChild size="lg" className="bg-violet-500 hover:bg-violet-600">
                <Link href="/auth/signup">
                  Start Free Trial <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild className="border-white/20 text-white hover:bg-white/10 backdrop-blur-sm">
                <Link href="/sales">Contact Security Team</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Status Legend */}
      <div className="container mx-auto px-4 max-w-7xl py-8 border-b border-white/10">
        <div className="flex flex-wrap gap-6 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            <span className="text-gray-400">Active</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            <span className="text-gray-400">In Progress</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-gray-500"></span>
            <span className="text-gray-400">Planned</span>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <section className="container mx-auto px-4 max-w-7xl py-12">
        <div className="grid lg:grid-cols-2 gap-8">
          {SECURITY_FEATURES.map((category) => (
            <div
              key={category.category}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-violet-500/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <category.icon className="w-5 h-5 text-violet-400" />
                </div>
                <h2 className="text-xl font-bold text-white">{category.category}</h2>
              </div>
              <div className="space-y-4">
                {category.features.map((feature) => (
                  <div key={feature.title} className="flex items-start gap-3 p-3 bg-white/5 rounded-lg backdrop-blur-sm">
                    <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${feature.status === 'active' ? 'bg-green-500' :
                        feature.status === 'in-progress' ? 'bg-amber-500' : 'bg-gray-500'
                      }`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <h3 className="font-medium text-white">{feature.title}</h3>
                        {getStatusBadge(feature.status)}
                      </div>
                      <p className="text-sm text-gray-400 mt-1">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Compliance Section */}
      <section className="py-12">
        <div className="container mx-auto px-4 max-w-7xl">
          <h2 className="text-2xl font-bold text-white mb-8">Compliance Status</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {COMPLIANCE_STATUS.map((item) => (
              <div
                key={item.name}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-all"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className={`w-2 h-2 rounded-full ${item.status === 'compliant' ? 'bg-green-500' :
                      item.status === 'in-progress' ? 'bg-amber-500' : 'bg-gray-500'
                    }`} />
                  <h3 className="font-bold text-white">{item.name}</h3>
                </div>
                <p className="text-xs text-gray-400">{item.description}</p>
                <div className={`text-xs mt-2 font-medium ${item.status === 'compliant' ? 'text-green-400' :
                    item.status === 'in-progress' ? 'text-amber-400' : 'text-gray-500'
                  }`}>
                  {item.status === 'compliant' ? '✓ Compliant' :
                    item.status === 'in-progress' ? '◐ In Progress' : '○ Planned'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technical Details */}
      <section className="container mx-auto px-4 max-w-7xl py-12">
        <h2 className="text-2xl font-bold text-white mb-8">Technical Implementation</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all">
            <Database className="w-8 h-8 text-violet-400 mb-4" />
            <h3 className="font-bold text-white mb-3">Data Storage</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-green-500" /> PostgreSQL on Neon</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-green-500" /> Encrypted connections (SSL)</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-green-500" /> Daily automated backups</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-green-500" /> Point-in-time recovery</li>
            </ul>
          </div>
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all">
            <Fingerprint className="w-8 h-8 text-violet-400 mb-4" />
            <h3 className="font-bold text-white mb-3">Authentication</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-green-500" /> NextAuth.js v5</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-green-500" /> JWT Sessions</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-green-500" /> OAuth2 Providers</li>
              <li className="flex items-center gap-2"><Clock className="w-3 h-3 text-gray-500" /> Hardware Key Support</li>
            </ul>
          </div>
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all">
            <Globe className="w-8 h-8 text-violet-400 mb-4" />
            <h3 className="font-bold text-white mb-3">Infrastructure</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-green-500" /> Vercel Edge Network</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-green-500" /> Global CDN (100+ PoPs)</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-green-500" /> DDoS Protection</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-green-500" /> 99.99% SLA</li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="bg-gradient-to-r from-violet-500/20 to-purple-500/20 backdrop-blur-xl border border-white/10 rounded-2xl p-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">Questions about security?</h2>
            <p className="text-gray-300 mb-8">Our team is happy to discuss your security requirements and compliance needs.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild className="bg-white text-violet-600 hover:bg-gray-100">
                <Link href="/sales">Contact Security Team</Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="border-white/20 text-white hover:bg-white/10">
                <Link href="/docs">View Documentation</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}