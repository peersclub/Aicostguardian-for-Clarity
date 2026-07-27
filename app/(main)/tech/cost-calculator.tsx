"use client"

import { useState } from 'react'
import { motion } from 'framer-motion'
import { DollarSign, TrendingDown, Sparkles } from 'lucide-react'

interface Provider {
  name: string
  color: string
  costPer1k: number
}

export default function CostCalculator() {
  const [tokensPerDay, setTokensPerDay] = useState(1000000) // 1M tokens

  const providers: Provider[] = [
    { name: 'OpenAI GPT-4', color: '#10a37f', costPer1k: 0.03 },
    { name: 'Claude Sonnet', color: '#a78bfa', costPer1k: 0.003 },
    { name: 'Gemini Pro', color: '#4285f4', costPer1k: 0.00025 },
    { name: 'Grok', color: '#1da1f2', costPer1k: 0.002 },
  ]

  const calculateCost = (provider: Provider) => {
    return ((tokensPerDay / 1000) * provider.costPer1k * 30).toFixed(2)
  }

  const lowestCost = Math.min(...providers.map((p) => parseFloat(calculateCost(p))))
  const savingsWithGuardian = (lowestCost * 0.3).toFixed(2) // 30% savings with optimization

  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.03] p-8 backdrop-blur-xl">
      {/* Header */}
      <div className="mb-6 text-center">
        <motion.div
          className="mb-2 inline-flex items-center gap-2 rounded-full bg-violet-500/20 px-4 py-1.5 text-xs font-medium text-violet-300"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Sparkles className="h-3 w-3" />
          Interactive Calculator
        </motion.div>
        <h3 className="text-xl font-semibold text-white">Cost Comparison</h3>
        <p className="mt-1 text-sm text-white/60">See potential savings across providers</p>
      </div>

      {/* Token Slider */}
      <div className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <label className="text-sm text-white/70">Daily Token Usage</label>
          <div className="text-lg font-semibold text-white">
            {(tokensPerDay / 1000000).toFixed(1)}M
          </div>
        </div>
        <input
          type="range"
          min="100000"
          max="10000000"
          step="100000"
          value={tokensPerDay}
          onChange={(e) => setTokensPerDay(parseInt(e.target.value))}
          className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 outline-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gradient-to-r [&::-webkit-slider-thumb]:from-violet-500 [&::-webkit-slider-thumb]:to-fuchsia-500 [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:transition-all hover:[&::-webkit-slider-thumb]:scale-110"
        />
        <div className="mt-2 flex justify-between text-xs text-white/40">
          <span>100K</span>
          <span>10M</span>
        </div>
      </div>

      {/* Provider Comparison */}
      <div className="mb-6 space-y-3">
        {providers.map((provider, i) => {
          const cost = parseFloat(calculateCost(provider))
          const percentage = (cost / Math.max(...providers.map((p) => parseFloat(calculateCost(p))))) * 100

          return (
            <motion.div
              key={provider.name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <div className="mb-1 flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: provider.color }}
                  />
                  <span className="text-white/80">{provider.name}</span>
                </div>
                <span className="font-semibold text-white">${cost}/mo</span>
              </div>
              <div className="relative h-2 overflow-hidden rounded-full bg-white/5">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: provider.color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 1, delay: 0.5 + i * 0.1, ease: 'easeOut' }}
                />
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Savings Card */}
      <motion.div
        className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/20 to-green-500/10 p-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.8 }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-500/20 p-2">
              <TrendingDown className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <div className="text-xs text-white/60">Potential Savings with AI Cost Guardian</div>
              <div className="text-2xl font-bold text-emerald-400">${savingsWithGuardian}/mo</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-white/60">Optimization</div>
            <div className="text-xl font-semibold text-white">~30%</div>
          </div>
        </div>

        {/* Animated sparkles */}
        <motion.div
          className="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-emerald-400/20 blur-2xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 3, repeat: Infinity }}
        />
      </motion.div>

      {/* Fine print */}
      <p className="mt-4 text-center text-xs text-white/40">
        * Estimates based on standard pricing. Actual savings may vary based on usage patterns.
      </p>
    </div>
  )
}
