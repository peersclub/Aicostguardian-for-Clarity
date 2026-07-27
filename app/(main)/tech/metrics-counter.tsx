"use client"

import { useEffect, useState } from 'react'
import { motion, useSpring, useTransform } from 'framer-motion'
import { Activity, DollarSign, Layers } from 'lucide-react'

interface MetricProps {
  label: string
  value: number
  suffix?: string
  icon: React.ElementType
  gradient: string
}

function AnimatedCounter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const spring = useSpring(0, { stiffness: 50, damping: 20 })
  const display = useTransform(spring, (current) =>
    Math.floor(current).toLocaleString() + suffix
  )

  useEffect(() => {
    spring.set(value)
  }, [spring, value])

  return <motion.span>{display}</motion.span>
}

function Metric({ label, value, suffix, icon: Icon, gradient }: MetricProps) {
  return (
    <motion.div
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl"
      whileHover={{ scale: 1.02, y: -4 }}
      transition={{ duration: 0.2 }}
    >
      {/* Gradient overlay on hover */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-100`} />

      {/* Content */}
      <div className="relative z-10">
        <div className="mb-3 flex items-center gap-2">
          <div className="rounded-lg bg-white/10 p-2">
            <Icon className="h-5 w-5 text-white/80" />
          </div>
        </div>
        <div className="mb-1 text-4xl font-bold text-white">
          <AnimatedCounter value={value} suffix={suffix} />
        </div>
        <div className="text-sm text-white/60">{label}</div>
      </div>

      {/* Animated pulse */}
      <motion.div
        className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/5 blur-2xl"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      />
    </motion.div>
  )
}

export default function MetricsCounter() {
  const [metrics, setMetrics] = useState({
    apiCalls: 0,
    costTracked: 0,
    providers: 0,
  })

  // Simulate real-time metrics
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics((prev) => ({
        apiCalls: Math.min(prev.apiCalls + Math.floor(Math.random() * 50), 15420),
        costTracked: Math.min(prev.costTracked + Math.floor(Math.random() * 5), 2847),
        providers: Math.min(prev.providers + (Math.random() > 0.9 ? 1 : 0), 7),
      }))
    }, 100)

    return () => clearInterval(interval)
  }, [])

  return (
    <motion.div
      className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
    >
      <Metric
        icon={Activity}
        label="API Calls Today"
        value={metrics.apiCalls}
        gradient="from-violet-500/20 to-purple-500/20"
      />
      <Metric
        icon={DollarSign}
        label="Cost Tracked"
        value={metrics.costTracked}
        suffix="k"
        gradient="from-cyan-500/20 to-blue-500/20"
      />
      <Metric
        icon={Layers}
        label="Providers Unified"
        value={metrics.providers}
        gradient="from-emerald-500/20 to-green-500/20"
      />
    </motion.div>
  )
}
