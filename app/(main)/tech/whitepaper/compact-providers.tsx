"use client"

import { motion } from 'framer-motion'
import { Zap, DollarSign, BarChart3, Shield } from 'lucide-react'
import Image from 'next/image'
import { getAIProviderLogo } from '@/components/ui/ai-logos'
import { useState } from 'react'

export function CompactProviders() {
  const [hoveredProvider, setHoveredProvider] = useState<string | null>(null)

  // Providers with scattered positions and sizes
  const providers = [
    {
      id: 'openai',
      name: 'OpenAI',
      models: ['GPT-4', 'GPT-4 Turbo', 'GPT-3.5'],
      position: { x: '15%', y: '20%' },
      size: 'large',
      available: true
    },
    {
      id: 'anthropic',
      name: 'Anthropic',
      models: ['Claude 3 Opus', 'Claude 3 Sonnet', 'Claude 3 Haiku'],
      position: { x: '75%', y: '15%' },
      size: 'large',
      available: true
    },
    {
      id: 'google',
      name: 'Google',
      models: ['Gemini Pro', 'Gemini Ultra'],
      position: { x: '85%', y: '60%' },
      size: 'medium',
      available: true
    },
    {
      id: 'xai',
      name: 'xAI',
      models: ['Grok'],
      position: { x: '10%', y: '70%' },
      size: 'medium',
      available: true
    },
    {
      id: 'perplexity',
      name: 'Perplexity',
      models: [],
      position: { x: '45%', y: '10%' },
      size: 'small',
      available: false
    },
    {
      id: 'cohere',
      name: 'Cohere',
      models: [],
      position: { x: '25%', y: '45%' },
      size: 'small',
      available: false
    },
    {
      id: 'mistral',
      name: 'Mistral',
      models: [],
      position: { x: '65%', y: '75%' },
      size: 'small',
      available: false
    },
    {
      id: 'meta',
      name: 'Meta',
      models: [],
      position: { x: '50%', y: '80%' },
      size: 'small',
      available: false
    },
  ]

  const features = [
    { icon: Zap, label: 'Unified API', description: 'Single interface' },
    { icon: DollarSign, label: 'Cost Tracking', description: 'Per-token pricing' },
    { icon: BarChart3, label: 'Analytics', description: 'Usage insights' },
    { icon: Shield, label: 'Secure Keys', description: 'Encrypted storage' },
  ]

  const getSizeClasses = (size: string) => {
    switch (size) {
      case 'large':
        return { container: 'h-24 w-24', icon: 'w-12 h-12', pulse: 'h-5 w-5' }
      case 'medium':
        return { container: 'h-20 w-20', icon: 'w-10 h-10', pulse: 'h-4 w-4' }
      case 'small':
        return { container: 'h-16 w-16', icon: 'w-8 h-8', pulse: 'h-3 w-3' }
      default:
        return { container: 'h-20 w-20', icon: 'w-10 h-10', pulse: 'h-4 w-4' }
    }
  }

  return (
    <div className="mx-auto max-w-[1200px]">
      <div className="mb-8 text-center">
        <h2 className="mb-2 text-2xl font-bold text-white">
          Multi-Provider Integration
        </h2>
        <p className="text-sm text-white/60">
          Unified platform for all AI providers
        </p>
      </div>

      {/* Orbital Scatter Layout */}
      <div className="rounded-xl border border-white/10 bg-white/[0.02] backdrop-blur-sm">
        <div className="relative h-[500px] md:h-[600px]">
          {/* Central Guardian Logo */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', duration: 0.8 }}
              className="relative"
            >
              <motion.div
                className="relative flex h-28 w-28 items-center justify-center rounded-3xl border-2 border-white/20 bg-white/[0.02] p-4 shadow-2xl"
                animate={{
                  boxShadow: [
                    '0 0 0 0 rgba(139, 92, 246, 0)',
                    '0 0 40px 8px rgba(139, 92, 246, 0.4)',
                    '0 0 0 0 rgba(139, 92, 246, 0)',
                  ],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                }}
              >
                <Image
                  src="/logo.png"
                  alt="AI Cost Guardian"
                  width={80}
                  height={80}
                  className="h-full w-full object-contain"
                />
              </motion.div>
            </motion.div>
          </div>

          {/* Scattered Provider Logos */}
          {providers.map((provider, idx) => {
            const sizeClasses = getSizeClasses(provider.size)

            return (
              <motion.div
                key={provider.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  delay: idx * 0.1 + 0.3,
                  type: 'spring',
                  stiffness: 100
                }}
                className="absolute group"
                style={{
                  left: provider.position.x,
                  top: provider.position.y,
                  transform: 'translate(-50%, -50%)'
                }}
                onMouseEnter={() => setHoveredProvider(provider.id)}
                onMouseLeave={() => setHoveredProvider(null)}
              >
                <motion.div
                  whileHover={{ scale: 1.15 }}
                  className="relative"
                >
                  <motion.div
                    className={`relative flex ${sizeClasses.container} items-center justify-center rounded-2xl border-2 border-white/20 bg-white/[0.02] shadow-xl transition-all ${
                      provider.available ? 'cursor-pointer' : 'cursor-default opacity-60'
                    }`}
                    animate={provider.available ? {
                      boxShadow: [
                        '0 0 0 0 rgba(139, 92, 246, 0)',
                        '0 0 25px 5px rgba(139, 92, 246, 0.3)',
                        '0 0 0 0 rgba(139, 92, 246, 0)',
                      ],
                    } : {}}
                    transition={{
                      duration: 2.5,
                      delay: idx * 0.4,
                      repeat: Infinity,
                    }}
                  >
                    <div className={`flex items-center justify-center ${provider.size === 'small' ? 'p-2' : 'p-3'}`}>
                      {getAIProviderLogo(provider.id, sizeClasses.icon, true)}
                    </div>

                    {/* Status indicator */}
                    {provider.available && (
                      <motion.div
                        className={`absolute -bottom-1 -right-1 ${sizeClasses.pulse} rounded-full border-2 border-gray-900 bg-green-400`}
                        animate={{
                          opacity: [0.4, 1, 0.4],
                        }}
                        transition={{
                          duration: 2,
                          delay: idx * 0.5,
                          repeat: Infinity,
                        }}
                      />
                    )}

                    {/* Coming Soon Badge */}
                    {!provider.available && (
                      <div className="absolute -top-2 -right-2">
                        <span className="rounded-full bg-violet-500/90 px-2 py-0.5 text-[10px] font-bold text-white shadow-lg">
                          Soon
                        </span>
                      </div>
                    )}
                  </motion.div>

                  {/* Hover Tooltip - Model Names */}
                  {hoveredProvider === provider.id && provider.available && provider.models.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute left-1/2 -translate-x-1/2 -bottom-2 translate-y-full z-30 pointer-events-none"
                    >
                      <div className="rounded-lg border border-white/20 bg-gray-900/95 backdrop-blur-xl px-3 py-2 shadow-2xl min-w-max">
                        <div className="text-xs font-semibold text-white mb-1">
                          {provider.name}
                        </div>
                        <div className="space-y-0.5">
                          {provider.models.map((model, i) => (
                            <div key={i} className="text-[10px] text-violet-300">
                              • {model}
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Connection line to center */}
                  <svg
                    className="absolute left-1/2 top-1/2 pointer-events-none"
                    style={{
                      width: '200px',
                      height: '200px',
                      overflow: 'visible',
                    }}
                  >
                    <motion.line
                      x1="0"
                      y1="0"
                      x2={`calc(50vw - ${provider.position.x})`}
                      y2={`calc(50vh - ${provider.position.y} - 250px)`}
                      stroke="#8b5cf6"
                      strokeWidth="1"
                      strokeOpacity="0.2"
                      strokeDasharray="3 3"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: provider.available ? 1 : 0.3 }}
                      transition={{ duration: 1.5, delay: idx * 0.1 }}
                    />
                  </svg>
                </motion.div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Features - Below Providers */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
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
                  <div className="text-sm font-semibold text-white">{feature.description}</div>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
