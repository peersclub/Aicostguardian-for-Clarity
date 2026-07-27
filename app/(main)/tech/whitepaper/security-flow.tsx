"use client"

import { motion, AnimatePresence } from 'framer-motion'
import { Key, Shield, Lock, CheckCircle2, AlertCircle } from 'lucide-react'
import { useState, useEffect } from 'react'

export function SecurityFlow() {
  const [activeStep, setActiveStep] = useState(0)
  const [isAnimating, setIsAnimating] = useState(true)

  const steps = [
    {
      id: 'request',
      title: 'Incoming Request',
      description: 'User initiates API call',
      icon: Shield,
      color: 'from-blue-500 to-cyan-500',
      details: ['Session token validated', 'CSRF protection', 'Rate limiting checked']
    },
    {
      id: 'decrypt',
      title: 'Key Decryption',
      description: 'Retrieve & decrypt API key',
      icon: Key,
      color: 'from-violet-500 to-purple-500',
      details: ['Fetch encrypted key from DB', 'Decrypt with ENCRYPTION_KEY', 'Load into memory']
    },
    {
      id: 'provider',
      title: 'Provider Call',
      description: 'Secure API request',
      icon: Lock,
      color: 'from-green-500 to-emerald-500',
      details: ['TLS encrypted connection', 'Signed requests', 'Correlation ID tracking']
    },
    {
      id: 'audit',
      title: 'Audit & Store',
      description: 'Log and persist data',
      icon: CheckCircle2,
      color: 'from-orange-500 to-red-500',
      details: ['Usage logged per org', 'Cost calculated', 'Audit trail recorded']
    }
  ]

  useEffect(() => {
    if (!isAnimating) return

    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length)
    }, 3000)

    return () => clearInterval(interval)
  }, [isAnimating, steps.length])

  return (
    <div className="mx-auto max-w-6xl">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-white mb-3">
          End-to-End Security Flow
        </h2>
        <p className="text-white/70 mb-6">
          Watch how every request is secured, encrypted, and audited
        </p>
        <button
          onClick={() => setIsAnimating(!isAnimating)}
          className="rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-sm text-white/80 hover:bg-white/10 transition-colors"
        >
          {isAnimating ? 'Pause Animation' : 'Resume Animation'}
        </button>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Connection line */}
        <div className="absolute left-0 right-0 top-20 h-1 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-orange-500/20" />

        {/* Animated progress bar */}
        <motion.div
          className="absolute left-0 top-20 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-orange-500"
          initial={{ width: '0%' }}
          animate={{
            width: `${((activeStep + 1) / steps.length) * 100}%`
          }}
          transition={{ duration: 0.5 }}
        />

        {/* Steps */}
        <div className="relative grid grid-cols-1 md:grid-cols-4 gap-6">
          {steps.map((step, idx) => {
            const Icon = step.icon
            const isActive = idx === activeStep
            const isPast = idx < activeStep
            const isFuture = idx > activeStep

            return (
              <motion.div
                key={step.id}
                className="relative"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                {/* Step number badge */}
                <div className="relative mx-auto w-fit mb-8">
                  <motion.div
                    className={`relative z-10 flex h-16 w-16 items-center justify-center rounded-full border-4 transition-all duration-500 ${
                      isActive
                        ? 'border-white/30 bg-gradient-to-br ' + step.color + ' shadow-2xl scale-110'
                        : isPast
                        ? 'border-white/20 bg-gradient-to-br ' + step.color + ' opacity-60'
                        : 'border-white/10 bg-white/5 opacity-40'
                    }`}
                    animate={isActive ? {
                      boxShadow: [
                        '0 0 20px rgba(139, 92, 246, 0.3)',
                        '0 0 40px rgba(139, 92, 246, 0.5)',
                        '0 0 20px rgba(139, 92, 246, 0.3)',
                      ]
                    } : {}}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Icon className="h-7 w-7 text-white" />
                  </motion.div>

                  {/* Pulse effect */}
                  {isActive && (
                    <motion.div
                      className={`absolute inset-0 rounded-full bg-gradient-to-br ${step.color} opacity-30`}
                      initial={{ scale: 1, opacity: 0.3 }}
                      animate={{ scale: 1.5, opacity: 0 }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    />
                  )}
                </div>

                {/* Step content */}
                <motion.div
                  className={`rounded-xl border p-6 backdrop-blur-sm transition-all duration-500 ${
                    isActive
                      ? 'border-white/30 bg-white/10 shadow-2xl'
                      : 'border-white/10 bg-white/[0.03]'
                  }`}
                  animate={{
                    scale: isActive ? 1.05 : 1,
                    y: isActive ? -8 : 0
                  }}
                  onClick={() => {
                    setActiveStep(idx)
                    setIsAnimating(false)
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  {/* Gradient overlay */}
                  <div className={`absolute inset-0 rounded-xl bg-gradient-to-br ${step.color} opacity-0 transition-opacity ${isActive ? 'opacity-5' : ''}`} />

                  <div className="relative">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-semibold text-white/50">
                        STEP {idx + 1}
                      </span>
                      {isPast && !isActive && (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      )}
                    </div>

                    <h3 className={`mb-2 text-lg font-semibold transition-colors ${
                      isActive ? 'text-white' : 'text-white/70'
                    }`}>
                      {step.title}
                    </h3>

                    <p className="mb-4 text-sm text-white/60">
                      {step.description}
                    </p>

                    {/* Details - only show when active */}
                    <AnimatePresence>
                      {isActive && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-2 border-t border-white/10 pt-4"
                        >
                          {step.details.map((detail, i) => (
                            <motion.div
                              key={i}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.1 }}
                              className="flex items-start gap-2 text-xs text-white/70"
                            >
                              <div className="mt-1 h-1.5 w-1.5 rounded-full bg-violet-400 flex-shrink-0" />
                              <span>{detail}</span>
                            </motion.div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Key features callout */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Field-level Encryption', value: 'AES-256-GCM' },
          { label: 'Zero-trust Architecture', value: 'Every Request Verified' },
          { label: 'Audit Compliance', value: 'SOC2 Ready' }
        ].map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
            className="rounded-xl border border-white/10 bg-white/[0.03] p-6 text-center backdrop-blur-sm"
          >
            <div className="text-2xl font-bold text-white mb-1">{item.value}</div>
            <div className="text-sm text-white/60">{item.label}</div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
