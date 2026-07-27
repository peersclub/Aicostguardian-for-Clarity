"use client"

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Shield, Server, Boxes, Lock, BarChart3, Zap, Database, Globe } from 'lucide-react'

interface Feature {
  key: string
  title: string
  icon: React.ElementType
  gradient: string
  visualization: React.ReactNode
}

// Mini visualizations for each feature
function SecurityViz() {
  return (
    <div className="relative h-32 w-full">
      {/* Encryption particles */}
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute h-1.5 w-1.5 rounded-full bg-violet-400"
          style={{
            left: `${(i * 5) % 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0, 1, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: i * 0.1,
            ease: 'easeInOut',
          }}
        />
      ))}
      {/* Lock icon */}
      <motion.div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        animate={{
          scale: [1, 1.1, 1],
        }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <Shield className="h-12 w-12 text-violet-300" />
      </motion.div>
    </div>
  )
}

function ScaleViz() {
  return (
    <div className="relative h-32 w-full">
      {/* Growing bars */}
      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-end gap-2">
        {[60, 80, 40, 90, 70, 85].map((height, i) => (
          <motion.div
            key={i}
            className="w-3 rounded-t bg-gradient-to-t from-cyan-500 to-blue-400"
            initial={{ height: 0 }}
            animate={{ height: `${height}%` }}
            transition={{ duration: 1, delay: i * 0.1, repeat: Infinity, repeatType: 'reverse' }}
          />
        ))}
      </div>
    </div>
  )
}

function ExtensibilityViz() {
  const providers = ['OpenAI', 'Claude', 'Gemini']
  return (
    <div className="relative h-32 w-full">
      {/* Provider nodes connecting */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="relative h-20 w-20">
          {providers.map((_, i) => (
            <motion.div
              key={i}
              className="absolute left-1/2 top-1/2 h-3 w-3 rounded-full bg-emerald-400"
              style={{
                transformOrigin: 'center',
              }}
              animate={{
                rotate: [0, 360],
                x: [0, Math.cos((i * 2 * Math.PI) / 3) * 30],
                y: [0, Math.sin((i * 2 * Math.PI) / 3) * 30],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                repeatType: 'reverse',
                ease: 'easeInOut',
              }}
            />
          ))}
          <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/80" />
        </div>
      </div>
    </div>
  )
}

function GovernanceViz() {
  return (
    <div className="relative h-32 w-full">
      {/* Budget meter */}
      <div className="absolute left-1/2 top-1/2 w-32 -translate-x-1/2 -translate-y-1/2">
        <div className="mb-2 flex justify-between text-xs text-white/60">
          <span>$0</span>
          <span>$10k</span>
        </div>
        <div className="relative h-3 overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full bg-gradient-to-r from-amber-500 to-rose-500"
            initial={{ width: '0%' }}
            animate={{ width: '75%' }}
            transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }}
          />
        </div>
        <div className="mt-1 text-center text-xs text-white/60">Budget Alert: 75%</div>
      </div>
    </div>
  )
}

function ObservabilityViz() {
  return (
    <div className="relative h-32 w-full overflow-hidden">
      {/* Data stream */}
      <svg className="h-full w-full" viewBox="0 0 200 100">
        <motion.path
          d="M 0,50 Q 50,20 100,50 T 200,50"
          fill="none"
          stroke="url(#gradient)"
          strokeWidth="2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        />
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0" />
            <stop offset="50%" stopColor="#8b5cf6" stopOpacity="1" />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  )
}

export default function InteractiveFeatures() {
  const [activeFeature, setActiveFeature] = useState<string | null>(null)

  const features: Feature[] = [
    {
      key: 'security',
      title: 'Security',
      icon: Shield,
      gradient: 'from-violet-500/25 to-fuchsia-500/25',
      visualization: <SecurityViz />,
    },
    {
      key: 'scale',
      title: 'Scale',
      icon: Server,
      gradient: 'from-indigo-500/25 to-cyan-500/25',
      visualization: <ScaleViz />,
    },
    {
      key: 'extensibility',
      title: 'Extensibility',
      icon: Boxes,
      gradient: 'from-emerald-500/25 to-lime-500/25',
      visualization: <ExtensibilityViz />,
    },
    {
      key: 'governance',
      title: 'Governance',
      icon: Lock,
      gradient: 'from-amber-500/25 to-rose-500/25',
      visualization: <GovernanceViz />,
    },
    {
      key: 'observability',
      title: 'Observability',
      icon: BarChart3,
      gradient: 'from-sky-500/25 to-purple-500/25',
      visualization: <ObservabilityViz />,
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
      {features.map((feature, i) => {
        const Icon = feature.icon
        const isActive = activeFeature === feature.key

        return (
          <motion.div
            key={feature.key}
            className="group relative cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl"
            onHoverStart={() => setActiveFeature(feature.key)}
            onHoverEnd={() => setActiveFeature(null)}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            whileHover={{ scale: 1.05, y: -8 }}
          >
            {/* Gradient background on hover */}
            <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-100`} />

            {/* Content */}
            <div className="relative z-10">
              {/* Icon - always visible */}
              <motion.div
                className="mb-4"
                animate={{
                  scale: isActive ? 1.2 : 1,
                  y: isActive ? -60 : 0,
                }}
                transition={{ duration: 0.3 }}
              >
                <Icon className="h-8 w-8 text-white/80" />
              </motion.div>

              {/* Title */}
              <motion.h3
                className="text-sm font-semibold text-white/90"
                animate={{
                  opacity: isActive ? 0 : 1,
                }}
                transition={{ duration: 0.2 }}
              >
                {feature.title}
              </motion.h3>

              {/* Visualization overlay on hover */}
              <AnimatePresence>
                {isActive && (
                  <motion.div
                    className="absolute inset-0 flex items-center justify-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {feature.visualization}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Glow effect */}
            <motion.div
              className="pointer-events-none absolute -inset-1 rounded-2xl bg-gradient-to-br from-white/0 via-white/0 to-white/0 opacity-0 blur-xl transition-opacity group-hover:opacity-40"
              style={{
                background: `radial-gradient(circle at center, ${feature.gradient.split(' ')[0].replace('from-', '')}, transparent)`,
              }}
            />
          </motion.div>
        )
      })}
    </div>
  )
}
