"use client"

import { motion } from 'framer-motion'
import { Shield, Server, Database, Lock, Globe, Zap } from 'lucide-react'

export function CompactArchitecture() {
  const layers = [
    { id: 'client', label: 'Client', icon: Globe, color: '#3b82f6', action: 'Request' },
    { id: 'auth', label: 'Auth', icon: Shield, color: '#8b5cf6', action: 'Validate' },
    { id: 'api', label: 'API', icon: Server, color: '#10b981', action: 'Process' },
    { id: 'security', label: 'Security', icon: Lock, color: '#f59e0b', action: 'Encrypt' },
    { id: 'data', label: 'Data', icon: Database, color: '#ec4899', action: 'Store' },
  ]

  const features = [
    { label: 'Multi-tenant Isolation', metric: '100%', icon: Shield },
    { label: 'AES-256 Encryption', metric: 'Field-level', icon: Lock },
    { label: 'Response Time', metric: '<50ms', icon: Zap },
  ]

  // Generate data packets flowing between layers
  const dataPackets = Array.from({ length: 4 }, (_, i) => ({
    id: i,
    delay: i * 1.5,
  }))

  return (
    <div className="mx-auto max-w-[1200px]">
      <div className="mb-8 text-center">
        <h2 className="mb-2 text-2xl font-bold text-white">
          Multi-Layer Architecture
        </h2>
        <p className="text-sm text-white/60">
          Five security layers protecting every request
        </p>
      </div>

      {/* Main Flow Diagram */}
      <div className="relative rounded-xl border border-white/10 bg-white/[0.02] py-8 px-4 md:px-8 backdrop-blur-sm">
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-8 md:gap-0">
          {layers.map((layer, idx) => {
            const Icon = layer.icon
            // Calculate when packet arrives at this node (travel time from previous node)
            const packetArrivalTime = idx * 2.5 // 2.5s per segment
            const arrivalProgress = Math.min(packetArrivalTime / 10, 0.95) // Clamp to max 0.95
            const pulseEndProgress = Math.min((packetArrivalTime + 0.3) / 10, 1.0) // Clamp to max 1.0

            return (
              <div key={layer.id} className="relative flex flex-col items-center">
                {/* Action label */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.1 + 0.5 }}
                  className="mb-2 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{
                    backgroundColor: `${layer.color}20`,
                    color: layer.color
                  }}
                >
                  {layer.action}
                </motion.div>

                {/* Layer Node */}
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: idx * 0.1, type: 'spring' }}
                  whileHover={{ scale: 1.1 }}
                  className="group relative z-10"
                >
                  <motion.div
                    className="relative flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-white/20 shadow-xl"
                    style={{ backgroundColor: `${layer.color}15` }}
                    animate={{
                      boxShadow: [
                        `0 0 0 0 ${layer.color}00`,
                        `0 0 0 0 ${layer.color}00`,
                        `0 0 30px 6px ${layer.color}50`,
                        `0 0 0 0 ${layer.color}00`,
                      ],
                    }}
                    transition={{
                      duration: 10, // Full cycle: 10s (2.5s * 4 segments)
                      times: [0, arrivalProgress, pulseEndProgress, 1],
                      repeat: Infinity,
                    }}
                  >
                    <Icon className="h-9 w-9 text-white" />

                    {/* Pulse ring - triggered by packet arrival */}
                    <motion.div
                      className="absolute inset-0 rounded-2xl border-2"
                      style={{ borderColor: layer.color }}
                      animate={{
                        scale: [1, 1, 1.2, 1],
                        opacity: [0, 0, 0.5, 0],
                      }}
                      transition={{
                        duration: 10,
                        times: [0, arrivalProgress, pulseEndProgress, 1],
                        repeat: Infinity,
                      }}
                    />
                  </motion.div>
                </motion.div>

                {/* Label */}
                <div className="mt-3 text-center">
                  <div className="text-sm font-semibold text-white/90">
                    {layer.label}
                  </div>
                </div>

                {/* Data flow line to next layer - Hidden on mobile */}
                {idx < layers.length - 1 && (
                  <svg
                    className="hidden md:block absolute left-[calc(50%+2.5rem)] top-1/2 -translate-y-1/2 h-0.5 w-[calc(100%+0.75rem)] pointer-events-none"
                    style={{ width: 'calc(20vw - 5rem)' }}
                  >
                    {/* Connection line */}
                    <motion.line
                      x1="0"
                      y1="0"
                      x2="100%"
                      y2="0"
                      stroke={layer.color}
                      strokeWidth="2"
                      strokeOpacity="0.3"
                      strokeDasharray="4 4"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1, delay: idx * 0.2 }}
                    />

                    {/* Single animated data packet per connection */}
                    <motion.circle
                      r="4"
                      fill={layer.color}
                      initial={{ cx: '0%' }}
                      animate={{ cx: ['0%', '100%'] }}
                      transition={{
                        duration: 2.5,
                        delay: idx * 2.5,
                        repeat: Infinity,
                        repeatDelay: 7.5, // Wait for other segments (3 * 2.5s)
                        ease: 'linear',
                      }}
                    >
                      <animate
                        attributeName="opacity"
                        values="0;1;1;1;0"
                        dur="2.5s"
                        begin={`${idx * 2.5}s`}
                        repeatCount="indefinite"
                      />
                    </motion.circle>

                    {/* Arrow head */}
                    <motion.polygon
                      points="0,-3 6,0 0,3"
                      fill={layer.color}
                      fillOpacity="0.5"
                      initial={{ x: '0%' }}
                      animate={{ x: '100%' }}
                      transition={{ duration: 1, delay: idx * 0.2 }}
                      style={{ transform: 'translateX(-6px)' }}
                    />
                  </svg>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Key Features - Below Animation */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {features.map((feature, idx) => {
          const Icon = feature.icon
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + idx * 0.1 }}
              whileHover={{ scale: 1.02 }}
              className="rounded-xl border border-white/10 bg-white/[0.02] p-4 backdrop-blur-sm"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5">
                  <Icon className="h-5 w-5 text-white/80" />
                </div>
                <div className="flex-1">
                  <div className="text-xs text-white/60">{feature.label}</div>
                  <div className="text-sm font-semibold text-white">
                    {feature.metric}
                  </div>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
