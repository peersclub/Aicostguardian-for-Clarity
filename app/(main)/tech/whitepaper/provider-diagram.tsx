"use client"

import { motion } from 'framer-motion'
import { Zap, DollarSign, BarChart3, Shield } from 'lucide-react'
import { useState } from 'react'

export function ProviderDiagram() {
  const [hoveredProvider, setHoveredProvider] = useState<string | null>(null)

  const providers = [
    { id: 'openai', name: 'OpenAI', color: '#10a37f', models: 'GPT-4, GPT-3.5', position: { x: 15, y: 20 } },
    { id: 'anthropic', name: 'Anthropic', color: '#D4A574', models: 'Claude 3', position: { x: 40, y: 10 } },
    { id: 'google', name: 'Google', color: '#4285f4', models: 'Gemini Pro', position: { x: 65, y: 20 } },
    { id: 'xai', name: 'xAI', color: '#000000', models: 'Grok', position: { x: 85, y: 30 } },
  ]

  const features = [
    { icon: Zap, label: 'Unified API', description: 'Single interface for all providers' },
    { icon: DollarSign, label: 'Cost Tracking', description: 'Per-token pricing across models' },
    { icon: BarChart3, label: 'Analytics', description: 'Usage insights and optimization' },
    { icon: Shield, label: 'Secure Keys', description: 'Encrypted storage and rotation' },
  ]

  return (
    <div className="mx-auto max-w-6xl">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-white mb-3">
          Multi-Provider Integration
        </h2>
        <p className="text-white/70">
          One unified platform for all your AI providers
        </p>
      </div>

      <div className="relative rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.02] to-white/[0.05] p-12 backdrop-blur-xl">
        {/* Central Hub */}
        <motion.div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, type: "spring" }}
        >
          <div className="relative">
            <motion.div
              className="relative z-10 flex h-32 w-32 items-center justify-center rounded-2xl border-2 border-violet-500/50 bg-gradient-to-br from-violet-600 to-purple-600 shadow-2xl"
              animate={{
                boxShadow: [
                  '0 0 30px rgba(139, 92, 246, 0.3)',
                  '0 0 60px rgba(139, 92, 246, 0.5)',
                  '0 0 30px rgba(139, 92, 246, 0.3)',
                ]
              }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <div className="text-center">
                <div className="text-sm font-semibold text-white/90 mb-1">AI COST</div>
                <div className="text-xl font-bold text-white">GUARDIAN</div>
              </div>
            </motion.div>

            {/* Pulse rings */}
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="absolute inset-0 rounded-2xl border-2 border-violet-500/30"
                initial={{ scale: 1, opacity: 0.5 }}
                animate={{ scale: 2 + i * 0.5, opacity: 0 }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  delay: i * 1,
                  ease: "easeOut"
                }}
              />
            ))}
          </div>
        </motion.div>

        {/* Provider Nodes */}
        <svg className="absolute inset-0 h-full w-full pointer-events-none">
          {providers.map((provider, idx) => {
            const isHovered = hoveredProvider === provider.id
            const startX = 50 // center
            const startY = 50 // center
            const endX = provider.position.x
            const endY = provider.position.y

            return (
              <motion.line
                key={provider.id}
                x1={`${startX}%`}
                y1={`${startY}%`}
                x2={`${endX}%`}
                y2={`${endY}%`}
                stroke={isHovered ? provider.color : 'rgba(255, 255, 255, 0.1)'}
                strokeWidth={isHovered ? '3' : '2'}
                strokeDasharray={isHovered ? '' : '8 4'}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1, delay: idx * 0.2 }}
              >
                {isHovered && (
                  <animate
                    attributeName="stroke-opacity"
                    values="0.3;1;0.3"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                )}
              </motion.line>
            )
          })}
        </svg>

        {providers.map((provider, idx) => (
          <motion.div
            key={provider.id}
            className="absolute pointer-events-auto"
            style={{
              left: `${provider.position.x}%`,
              top: `${provider.position.y}%`,
              transform: 'translate(-50%, -50%)'
            }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 + idx * 0.1, type: "spring" }}
            onMouseEnter={() => setHoveredProvider(provider.id)}
            onMouseLeave={() => setHoveredProvider(null)}
          >
            <motion.div
              className={`relative rounded-xl border-2 p-6 backdrop-blur-sm transition-all duration-300 ${
                hoveredProvider === provider.id
                  ? 'border-white/40 bg-white/15 shadow-2xl scale-110'
                  : 'border-white/20 bg-white/5'
              }`}
              whileHover={{ scale: 1.1 }}
            >
              {/* Provider color accent */}
              <div
                className="absolute inset-0 rounded-xl opacity-10"
                style={{ backgroundColor: provider.color }}
              />

              <div className="relative text-center min-w-[140px]">
                <div className="mb-2 flex items-center justify-center">
                  <div
                    className="h-12 w-12 rounded-lg flex items-center justify-center font-bold text-white text-lg"
                    style={{ backgroundColor: provider.color }}
                  >
                    {provider.name[0]}
                  </div>
                </div>
                <h4 className="font-semibold text-white mb-1">{provider.name}</h4>
                <p className="text-xs text-white/60">{provider.models}</p>

                {/* Animated badge when hovered */}
                {hoveredProvider === provider.id && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-3 rounded-full bg-white/10 px-3 py-1 text-xs text-white/80"
                  >
                    ✓ Connected
                  </motion.div>
                )}
              </div>

              {/* Glow effect when hovered */}
              {hoveredProvider === provider.id && (
                <motion.div
                  className="absolute inset-0 rounded-xl"
                  style={{ backgroundColor: provider.color, opacity: 0.2 }}
                  initial={{ scale: 1 }}
                  animate={{ scale: 1.2, opacity: 0 }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              )}
            </motion.div>
          </motion.div>
        ))}
      </div>

      {/* Feature Grid */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-4 gap-6">
        {features.map((feature, idx) => {
          const Icon = feature.icon
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ scale: 1.05 }}
              className="group relative rounded-xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm transition-all hover:border-white/20 hover:bg-white/[0.06]"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-500">
                <Icon className="h-6 w-6 text-white" />
              </div>
              <h4 className="mb-2 font-semibold text-white">{feature.label}</h4>
              <p className="text-sm text-white/60">{feature.description}</p>

              {/* Hover gradient */}
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-violet-500/0 to-purple-500/0 opacity-0 transition-opacity group-hover:from-violet-500/5 group-hover:to-purple-500/5 group-hover:opacity-100" />
            </motion.div>
          )
        })}
      </div>

      {/* Stats */}
      <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
        {[
          { value: '4+', label: 'AI Providers' },
          { value: '12+', label: 'Model Options' },
          { value: '100%', label: 'API Coverage' },
          { value: '<50ms', label: 'Overhead' },
        ].map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
            className="rounded-xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-white/[0.02] p-6 backdrop-blur-sm"
          >
            <div className="text-3xl font-bold text-white mb-2">{stat.value}</div>
            <div className="text-sm text-white/60">{stat.label}</div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
