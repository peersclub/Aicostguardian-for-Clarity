"use client"

import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { FileDown, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { CompactArchitecture } from './compact-architecture'
import { CompactSecurity } from './compact-security'
import { CompactProviders } from './compact-providers'
import { CompactCompliance } from './compact-compliance'

export default function WhitepaperClient() {
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-12">
      {/* Hero Section - Compact */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12 text-center"
      >
        <h1 className="mb-3 bg-gradient-to-br from-white via-white/90 to-violet-200 bg-clip-text text-4xl font-bold text-transparent sm:text-5xl">
          Enterprise Architecture & Security
        </h1>

        <p className="mx-auto mb-6 max-w-2xl text-sm text-white/60">
          Visual explainer of our multi-layer architecture, security pipeline, provider integrations, and compliance framework
        </p>

        <div className="flex items-center justify-center gap-3">
          <Link href="/tech">
            <Button
              variant="outline"
              size="sm"
              className="border-white/20 bg-white/5 text-white hover:bg-white/10"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </Link>
          <Button
            size="sm"
            className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500"
          >
            <FileDown className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </motion.div>

      {/* Visual Sections - Better Spacing */}
      <div className="space-y-24 md:space-y-32">
        {/* Architecture */}
        <motion.section
          id="architecture"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
        >
          <CompactArchitecture />
        </motion.section>

        {/* Security */}
        <motion.section
          id="security"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
        >
          <CompactSecurity />
        </motion.section>

        {/* Providers */}
        <motion.section
          id="providers"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
        >
          <CompactProviders />
        </motion.section>

        {/* Compliance */}
        <motion.section
          id="compliance"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
        >
          <CompactCompliance />
        </motion.section>
      </div>

      {/* CTA Section - Compact */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mt-16 text-center"
      >
        <div className="mx-auto max-w-2xl rounded-xl border border-white/10 bg-white/[0.02] p-8 backdrop-blur-sm">
          <h2 className="mb-3 text-2xl font-bold text-white">
            Ready to secure your AI infrastructure?
          </h2>
          <p className="mb-6 text-sm text-white/60">
            Talk to our team about enterprise-grade AI cost management and security
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              size="sm"
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500"
            >
              Talk to Sales
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="border-white/20 bg-white/5 text-white hover:bg-white/10"
            >
              Book Demo
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Quick Navigation - Compact */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="fixed bottom-6 left-1/2 z-50 hidden -translate-x-1/2 md:block"
      >
        <div className="flex gap-1 rounded-full border border-white/10 bg-black/80 p-1.5 backdrop-blur-xl">
          {[
            { id: 'architecture', label: 'Architecture' },
            { id: 'security', label: 'Security' },
            { id: 'providers', label: 'Providers' },
            { id: 'compliance', label: 'Compliance' },
          ].map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="rounded-full px-3 py-1.5 text-xs text-white/70 transition-all hover:bg-white/10 hover:text-white"
            >
              {section.label}
            </a>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
