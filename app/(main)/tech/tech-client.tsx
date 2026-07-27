"use client"

import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useTransform } from 'framer-motion'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Sparkles, ArrowRight } from 'lucide-react'

const AmbientScene = dynamic(() => import('./ambient-scene'), { ssr: false })
const MetricsCounter = dynamic(() => import('./metrics-counter'), { ssr: false })
const InteractiveFeatures = dynamic(() => import('./interactive-features'), { ssr: false })
const ArchitectureDiagram = dynamic(() => import('./architecture-diagram'), { ssr: false })
const CostCalculator = dynamic(() => import('./cost-calculator'), { ssr: false })

export default function TechClient() {
  const containerRef = useRef<HTMLDivElement>(null)

  return (
    <div ref={containerRef} className="relative">
      {/* Ambient animated background */}
      <AmbientScene />

      {/* Hero - Minimal tagline */}
      <section className="relative z-10 mx-auto flex max-w-7xl flex-col items-center gap-8 px-6 py-20 text-center">
        <motion.div
          className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-sm text-violet-300"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Sparkles className="h-4 w-4" />
          Interactive Experience
        </motion.div>

        <motion.h1
          className="max-w-4xl bg-gradient-to-br from-white via-white/95 to-violet-200 bg-clip-text text-5xl font-bold tracking-tight text-transparent sm:text-7xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          See Every Dollar.<br />Control Every Call.
        </motion.h1>

        {/* Live Metrics */}
        <div className="w-full max-w-5xl">
          <MetricsCounter />
        </div>
      </section>

      {/* Interactive Features Grid */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 py-16">
        <motion.div
          className="mb-8 text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <h2 className="mb-2 text-3xl font-bold text-white">Built for Enterprise</h2>
          <p className="text-white/60">Hover to explore each capability</p>
        </motion.div>
        <InteractiveFeatures />
      </section>

      {/* Architecture Diagram */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 py-16">
        <ArchitectureDiagram />
      </section>

      {/* Cost Calculator */}
      <section className="relative z-10 mx-auto max-w-4xl px-6 py-16">
        <CostCalculator />
      </section>

      {/* CTA - Minimal */}
      <section className="relative z-10 mx-auto max-w-5xl px-6 pb-28 pt-16 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
          className="group relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-violet-500/10 via-fuchsia-500/5 to-cyan-500/10 p-12 backdrop-blur-xl"
        >
          <div className="relative z-10">
            <h3 className="mb-3 text-3xl font-bold tracking-tight text-white">Ready to optimize?</h3>
            <p className="mx-auto mb-8 max-w-2xl text-lg text-white/70">
              Join enterprises tracking millions in AI spend
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link href="/dashboard">
                <Button size="lg" className="bg-violet-600 hover:bg-violet-500">
                  Get Started <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/tech/whitepaper">
                <Button size="lg" variant="outline" className="border-white/15 bg-white/5 text-white hover:bg-white/10">
                  Technical Whitepaper
                </Button>
              </Link>
            </div>
          </div>

          {/* Animated gradient orbs */}
          <motion.div
            className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{ duration: 4, repeat: Infinity }}
          />
          <motion.div
            className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-cyan-500/20 blur-3xl"
            animate={{
              scale: [1.2, 1, 1.2],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{ duration: 4, repeat: Infinity }}
          />
        </motion.div>
      </section>
    </div>
  )
}
