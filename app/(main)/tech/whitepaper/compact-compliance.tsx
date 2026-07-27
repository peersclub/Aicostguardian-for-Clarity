"use client"

import { motion } from 'framer-motion'
import { Shield, Lock, Eye, FileCheck, Activity, CheckCircle2, AlertCircle } from 'lucide-react'

export function CompactCompliance() {
  // Control Domains positioned around central hub
  const controlDomains = [
    {
      id: 'access',
      label: 'Access Control',
      icon: Shield,
      position: { x: '20%', y: '35%' },
      metrics: { coverage: '100%', controls: '12' },
      color: '#3b82f6'
    },
    {
      id: 'encryption',
      label: 'Data Protection',
      icon: Lock,
      position: { x: '80%', y: '35%' },
      metrics: { coverage: '100%', controls: '8' },
      color: '#8b5cf6'
    },
    {
      id: 'audit',
      label: 'Audit & Logging',
      icon: Eye,
      position: { x: '20%', y: '65%' },
      metrics: { coverage: '100%', controls: '10' },
      color: '#10b981'
    },
    {
      id: 'compliance',
      label: 'Policy & Governance',
      icon: FileCheck,
      position: { x: '80%', y: '65%' },
      metrics: { coverage: '95%', controls: '15' },
      color: '#f59e0b'
    },
  ]

  // Compliance certifications/frameworks
  const certifications = [
    { name: 'SOC 2 Type II', status: 'ready', icon: CheckCircle2, color: '#10b981' },
    { name: 'GDPR', status: 'compliant', icon: CheckCircle2, color: '#10b981' },
    { name: 'HIPAA', status: 'ready', icon: CheckCircle2, color: '#10b981' },
    { name: 'ISO 27001', status: 'in-progress', icon: AlertCircle, color: '#f59e0b' },
  ]

  const metrics = [
    { label: 'Controls Automated', value: '45/45' },
    { label: 'Audit Frequency', value: 'Real-time' },
    { label: 'Compliance Score', value: '98.7%' },
  ]

  return (
    <div className="mx-auto max-w-[1200px]">
      <div className="mb-8 text-center">
        <h2 className="mb-2 text-2xl font-bold text-white">
          Governance & Compliance
        </h2>
        <p className="text-sm text-white/60">
          Enterprise-grade security controls and certifications
        </p>
      </div>

      {/* Compliance Control Center */}
      <div className="rounded-xl border border-white/10 bg-white/[0.02] backdrop-blur-sm">
        <div className="relative h-[450px] md:h-[500px] p-6">
          {/* Central Compliance Hub */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', duration: 0.8 }}
              className="relative"
            >
              <motion.div
                className="relative flex flex-col items-center justify-center h-32 w-32 rounded-2xl border-2 border-white/20 bg-gradient-to-br from-violet-600/20 to-purple-600/20 backdrop-blur-xl shadow-2xl"
                animate={{
                  boxShadow: [
                    '0 0 0 0 rgba(139, 92, 246, 0)',
                    '0 0 40px 8px rgba(139, 92, 246, 0.5)',
                    '0 0 0 0 rgba(139, 92, 246, 0)',
                  ],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                }}
              >
                <Activity className="h-12 w-12 text-white mb-2" />
                <div className="text-xs font-semibold text-white">Control Center</div>
                <div className="text-[10px] text-green-400 mt-1">Active Monitoring</div>
              </motion.div>
            </motion.div>
          </div>

          {/* Control Domain Nodes */}
          {controlDomains.map((domain, idx) => {
            const Icon = domain.icon

            return (
              <motion.div
                key={domain.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  delay: idx * 0.15 + 0.3,
                  type: 'spring',
                }}
                className="absolute group"
                style={{
                  left: domain.position.x,
                  top: domain.position.y,
                  transform: 'translate(-50%, -50%)'
                }}
              >
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  className="relative"
                >
                  <motion.div
                    className="relative flex h-24 w-24 flex-col items-center justify-center rounded-xl border-2 border-white/20 bg-white/[0.02] shadow-xl cursor-pointer"
                    style={{ backgroundColor: `${domain.color}10` }}
                    animate={{
                      boxShadow: [
                        `0 0 0 0 ${domain.color}00`,
                        `0 0 20px 4px ${domain.color}40`,
                        `0 0 0 0 ${domain.color}00`,
                      ],
                    }}
                    transition={{
                      duration: 2.5,
                      delay: idx * 0.6,
                      repeat: Infinity,
                    }}
                  >
                    <Icon className="h-8 w-8 text-white mb-1" />
                    <div className="text-[10px] font-semibold text-white/90 text-center px-2">
                      {domain.label}
                    </div>

                    {/* Status indicator */}
                    <motion.div
                      className="absolute -top-1 -right-1 h-4 w-4 rounded-full border-2 border-gray-900 bg-green-400"
                      animate={{
                        opacity: [0.4, 1, 0.4],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                      }}
                    />
                  </motion.div>

                  {/* Hover Metrics */}
                  <div className="absolute left-1/2 -translate-x-1/2 -bottom-2 translate-y-full opacity-0 group-hover:opacity-100 transition-opacity z-30 pointer-events-none">
                    <div className="rounded-lg border border-white/20 bg-gray-900/95 backdrop-blur-xl px-3 py-2 shadow-2xl min-w-max">
                      <div className="text-xs text-white/60">Coverage: <span className="text-green-400 font-semibold">{domain.metrics.coverage}</span></div>
                      <div className="text-xs text-white/60">Controls: <span className="text-violet-400 font-semibold">{domain.metrics.controls}</span></div>
                    </div>
                  </div>

                  {/* Curved connection to center */}
                  <svg
                    className="absolute left-1/2 top-1/2 pointer-events-none"
                    style={{
                      width: '400px',
                      height: '400px',
                      overflow: 'visible',
                    }}
                  >
                    <defs>
                      <linearGradient id={`gradient-${domain.id}`} gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor={domain.color} stopOpacity="0.4" />
                        <stop offset="100%" stopColor={domain.color} stopOpacity="0.1" />
                      </linearGradient>
                    </defs>
                    <motion.path
                      d={
                        domain.position.x === '20%' && domain.position.y === '35%'
                          ? 'M 0,0 Q -40,-20 -80,-40'  // Top-left: curve up-left
                          : domain.position.x === '80%' && domain.position.y === '35%'
                          ? 'M 0,0 Q 40,-20 80,-40'    // Top-right: curve up-right
                          : domain.position.x === '20%' && domain.position.y === '65%'
                          ? 'M 0,0 Q -40,20 -80,40'    // Bottom-left: curve down-left
                          : 'M 0,0 Q 40,20 80,40'       // Bottom-right: curve down-right
                      }
                      stroke={`url(#gradient-${domain.id})`}
                      strokeWidth="2"
                      fill="none"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ duration: 1.5, delay: idx * 0.2, ease: "easeInOut" }}
                    />
                  </svg>
                </motion.div>
              </motion.div>
            )
          })}
        </div>

        {/* Certifications & Compliance Frameworks */}
        <div className="border-t border-white/10 px-6 py-5">
          <div className="mb-3 text-center">
            <h3 className="text-sm font-semibold text-white/80">Certifications & Standards</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {certifications.map((cert, idx) => {
              const Icon = cert.icon
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 + idx * 0.1 }}
                  className="rounded-lg border border-white/10 bg-white/[0.02] px-3 py-3 text-center hover:bg-white/[0.04] transition-all"
                >
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <Icon className="h-3.5 w-3.5" style={{ color: cert.color }} />
                    <div className="text-xs font-semibold text-white">
                      {cert.name}
                    </div>
                  </div>
                  <div className="text-[10px] capitalize" style={{ color: cert.color }}>
                    {cert.status.replace('-', ' ')}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Key Metrics */}
        <div className="border-t border-white/10 px-6 py-4">
          <div className="grid grid-cols-3 gap-4">
            {metrics.map((metric, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 + idx * 0.1 }}
                className="text-center"
              >
                <div className="text-sm font-semibold text-white">{metric.value}</div>
                <div className="text-xs text-white/50">{metric.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
