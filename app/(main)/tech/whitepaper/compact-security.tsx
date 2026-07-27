"use client"

import { motion } from 'framer-motion'
import { Shield, Key, Zap, Database, CheckCircle2 } from 'lucide-react'

export function CompactSecurity() {
  const stages = [
    {
      id: 'validate',
      title: 'Validate',
      icon: Shield,
      color: '#3b82f6',
      checks: ['Session', 'CSRF', 'Rate Limit'],
    },
    {
      id: 'decrypt',
      title: 'Decrypt',
      icon: Key,
      color: '#8b5cf6',
      checks: ['Fetch Key', 'AES-256', 'Load Memory'],
    },
    {
      id: 'execute',
      title: 'Execute',
      icon: Zap,
      color: '#10b981',
      checks: ['TLS 1.3', 'Sign', 'Track'],
    },
    {
      id: 'audit',
      title: 'Audit',
      icon: Database,
      color: '#f59e0b',
      checks: ['Log', 'Cost', 'Trail'],
    },
  ]

  return (
    <div className="mx-auto max-w-[1200px]">
      <div className="mb-8 text-center">
        <h2 className="mb-2 text-2xl font-bold text-white">
          Security Pipeline
        </h2>
        <p className="text-sm text-white/60">
          Four-stage validation, encryption, and audit process
        </p>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 md:p-6 backdrop-blur-sm">
        {/* Stages */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {stages.map((stage, idx) => {
            const Icon = stage.icon
            return (
              <motion.div
                key={stage.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -4 }}
                className="group relative"
              >
                <div className="relative rounded-xl border border-white/10 bg-white/[0.02] p-4 transition-all hover:border-white/20 hover:bg-white/[0.04]">
                  {/* Stage Header */}
                  <div className="mb-3 flex items-center gap-3">
                    <motion.div
                      className="flex h-10 w-10 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${stage.color}20` }}
                      animate={{
                        boxShadow: [
                          `0 0 0 0 ${stage.color}00`,
                          `0 0 12px 2px ${stage.color}40`,
                          `0 0 0 0 ${stage.color}00`,
                        ],
                      }}
                      transition={{
                        duration: 2,
                        delay: idx * 0.5,
                        repeat: Infinity,
                      }}
                    >
                      <Icon className="h-5 w-5 text-white" />
                    </motion.div>
                    <div>
                      <div className="text-xs text-white/40">Step {idx + 1}</div>
                      <div className="text-sm font-semibold text-white">
                        {stage.title}
                      </div>
                    </div>
                  </div>

                  {/* Checks */}
                  <div className="space-y-1.5">
                    {stage.checks.map((check, checkIdx) => (
                      <motion.div
                        key={checkIdx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 + checkIdx * 0.05 }}
                        className="flex items-center gap-2 rounded-lg bg-white/[0.02] px-2 py-1.5"
                      >
                        <motion.div
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: stage.color }}
                          animate={{
                            opacity: [0.4, 1, 0.4],
                          }}
                          transition={{
                            duration: 2,
                            delay: checkIdx * 0.3,
                            repeat: Infinity,
                          }}
                        />
                        <span className="text-xs text-white/70">{check}</span>
                      </motion.div>
                    ))}
                  </div>

                  {/* Hover indicator */}
                  <div
                    className="absolute inset-0 rounded-xl opacity-0 transition-opacity group-hover:opacity-5"
                    style={{ backgroundColor: stage.color }}
                  />
                </div>

                {/* Connector */}
                {idx < stages.length - 1 && (
                  <div className="absolute -right-2 top-1/2 z-10 hidden h-0.5 w-4 -translate-y-1/2 bg-gradient-to-r from-white/20 to-transparent md:block" />
                )}
              </motion.div>
            )
          })}
        </div>

        {/* Bottom Stats */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/5 pt-4">
          {[
            { label: 'Latency', value: '<100ms' },
            { label: 'Encryption', value: 'AES-256' },
            { label: 'Coverage', value: '100%' },
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 + idx * 0.1 }}
              className="text-center"
            >
              <div className="text-sm font-semibold text-white">{stat.value}</div>
              <div className="text-xs text-white/50">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
