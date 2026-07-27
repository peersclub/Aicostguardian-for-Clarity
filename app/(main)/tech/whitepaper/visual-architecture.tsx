"use client"

import { motion } from 'framer-motion'
import { Shield, Server, Lock, Database, Globe, Zap, Users, ArrowRight } from 'lucide-react'
import { useState } from 'react'

export function VisualArchitecture() {
  const [hoveredLayer, setHoveredLayer] = useState<string | null>(null)

  const layers = [
    {
      id: 'client',
      name: 'Client Layer',
      icon: Globe,
      color: 'from-violet-500 to-purple-500',
      items: ['Next.js Frontend', 'WebSocket', 'Real-time Updates'],
      position: 'top-4'
    },
    {
      id: 'auth',
      name: 'Authentication',
      icon: Shield,
      color: 'from-blue-500 to-cyan-500',
      items: ['NextAuth + SSO', 'RBAC', 'Session Management'],
      position: 'top-32'
    },
    {
      id: 'api',
      name: 'API Layer',
      icon: Server,
      color: 'from-green-500 to-emerald-500',
      items: ['REST Endpoints', 'Provider Abstraction', 'Queue Jobs'],
      position: 'top-60'
    },
    {
      id: 'security',
      name: 'Security Layer',
      icon: Lock,
      color: 'from-orange-500 to-red-500',
      items: ['Field Encryption', 'Key Management', 'Audit Logs'],
      position: 'top-[22rem]'
    },
    {
      id: 'data',
      name: 'Data Layer',
      icon: Database,
      color: 'from-pink-500 to-rose-500',
      items: ['PostgreSQL', 'Multi-tenant Isolation', 'Prisma ORM'],
      position: 'top-[30rem]'
    }
  ]

  const dataFlows = [
    { from: 0, to: 1, label: 'Auth Check' },
    { from: 1, to: 2, label: 'Authorized Request' },
    { from: 2, to: 3, label: 'Decrypt Keys' },
    { from: 3, to: 4, label: 'Store Data' },
  ]

  return (
    <div className="relative mx-auto max-w-5xl">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-white mb-3">
          Multi-Layer Security Architecture
        </h2>
        <p className="text-white/70">
          Hover over each layer to explore how data flows through our secure system
        </p>
      </div>

      <div className="relative h-[36rem] rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.02] to-white/[0.05] p-8 backdrop-blur-xl">
        {/* Connection Lines */}
        <svg className="absolute inset-0 h-full w-full">
          {dataFlows.map((flow, idx) => {
            const fromY = 80 + flow.from * 120 + 40
            const toY = 80 + flow.to * 120
            const isActive = hoveredLayer === layers[flow.from].id || hoveredLayer === layers[flow.to].id

            return (
              <g key={idx}>
                <motion.line
                  x1="50%"
                  y1={fromY}
                  x2="50%"
                  y2={toY}
                  stroke={isActive ? 'rgba(139, 92, 246, 0.6)' : 'rgba(255, 255, 255, 0.1)'}
                  strokeWidth={isActive ? '3' : '2'}
                  strokeDasharray="8 4"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1, delay: idx * 0.2 }}
                />
                {/* Animated dot */}
                {isActive && (
                  <motion.circle
                    cx="50%"
                    cy={fromY}
                    r="4"
                    fill="#8b5cf6"
                    initial={{ cy: fromY }}
                    animate={{ cy: toY }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                  />
                )}
                {/* Flow label */}
                <text
                  x="52%"
                  y={(fromY + toY) / 2}
                  fill={isActive ? '#a78bfa' : 'rgba(255, 255, 255, 0.4)'}
                  fontSize="11"
                  fontWeight="500"
                >
                  {flow.label}
                </text>
              </g>
            )
          })}
        </svg>

        {/* Architecture Layers */}
        {layers.map((layer, idx) => {
          const Icon = layer.icon
          const isHovered = hoveredLayer === layer.id
          const isConnected = dataFlows.some(
            flow => layers[flow.from].id === hoveredLayer || layers[flow.to].id === hoveredLayer
          )

          return (
            <motion.div
              key={layer.id}
              className={`absolute left-1/2 -translate-x-1/2 w-96 ${layer.position}`}
              initial={{ opacity: 0, x: '-50%', y: 20 }}
              animate={{ opacity: 1, x: '-50%', y: 0 }}
              transition={{ delay: idx * 0.1 }}
              onMouseEnter={() => setHoveredLayer(layer.id)}
              onMouseLeave={() => setHoveredLayer(null)}
            >
              <motion.div
                className={`relative rounded-xl border p-5 backdrop-blur-sm transition-all duration-300 ${
                  isHovered
                    ? 'border-white/30 bg-white/10 shadow-2xl scale-105'
                    : 'border-white/10 bg-white/[0.03]'
                }`}
                whileHover={{ scale: 1.02 }}
              >
                {/* Gradient accent */}
                <div className={`absolute inset-0 rounded-xl bg-gradient-to-r ${layer.color} opacity-0 transition-opacity ${isHovered ? 'opacity-10' : ''}`} />

                <div className="relative flex items-center gap-4">
                  <div className={`rounded-lg bg-gradient-to-br ${layer.color} p-3`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-white mb-2">{layer.name}</h3>
                    <div className="flex flex-wrap gap-2">
                      {layer.items.map((item, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-white/80"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Pulse effect on hover */}
                {isHovered && (
                  <motion.div
                    className={`absolute inset-0 rounded-xl bg-gradient-to-r ${layer.color} opacity-20`}
                    initial={{ scale: 1, opacity: 0.2 }}
                    animate={{ scale: 1.1, opacity: 0 }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                )}
              </motion.div>
            </motion.div>
          )
        })}
      </div>

      {/* Legend */}
      <div className="mt-8 flex items-center justify-center gap-6 text-sm text-white/60">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-violet-500" />
          <span>Active Layer</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-0.5 w-8 border-t-2 border-dashed border-white/30" />
          <span>Data Flow</span>
        </div>
      </div>
    </div>
  )
}
