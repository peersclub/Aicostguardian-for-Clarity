"use client"

import { motion } from 'framer-motion'
import { Shield, Lock, Eye, FileCheck, Users, Globe, Activity, AlertCircle } from 'lucide-react'
import { useState } from 'react'

export function ComplianceVisual() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const complianceAreas = [
    {
      id: 'access',
      title: 'Access Control',
      icon: Shield,
      color: 'from-blue-500 to-cyan-500',
      features: [
        'Multi-factor Authentication',
        'Role-Based Access (RBAC)',
        'Session Management',
        'SSO Integration'
      ],
      position: { top: '10%', left: '15%' }
    },
    {
      id: 'encryption',
      title: 'Data Protection',
      icon: Lock,
      color: 'from-violet-500 to-purple-500',
      features: [
        'AES-256-GCM Encryption',
        'Key Rotation',
        'Field-Level Encryption',
        'TLS 1.3'
      ],
      position: { top: '10%', right: '15%' }
    },
    {
      id: 'audit',
      title: 'Audit & Logging',
      icon: Eye,
      color: 'from-green-500 to-emerald-500',
      features: [
        'Comprehensive Audit Trails',
        'Tamper-Proof Logs',
        'Real-time Monitoring',
        'Correlation IDs'
      ],
      position: { bottom: '10%', left: '15%' }
    },
    {
      id: 'compliance',
      title: 'Compliance',
      icon: FileCheck,
      color: 'from-orange-500 to-red-500',
      features: [
        'SOC2 Ready',
        'GDPR Compliant',
        'Data Residency',
        'Export Controls'
      ],
      position: { bottom: '10%', right: '15%' }
    }
  ]

  const centerFeatures = [
    { icon: Users, label: 'Multi-tenant Isolation', angle: 0 },
    { icon: Globe, label: 'Regional Pinning', angle: 90 },
    { icon: Activity, label: 'Real-time Observability', angle: 180 },
    { icon: AlertCircle, label: 'Anomaly Detection', angle: 270 },
  ]

  return (
    <div className="mx-auto max-w-6xl">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-white mb-3">
          Governance & Compliance Framework
        </h2>
        <p className="text-white/70">
          Enterprise-grade security controls across every layer
        </p>
      </div>

      <div className="relative aspect-square max-w-3xl mx-auto rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.02] to-white/[0.05] p-8 backdrop-blur-xl">
        {/* Central Shield */}
        <motion.div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.8, type: "spring" }}
        >
          <div className="relative">
            {/* Main shield */}
            <div className="relative z-10 flex h-40 w-40 items-center justify-center rounded-full border-4 border-white/20 bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600 shadow-2xl">
              <Shield className="h-20 w-20 text-white" />
            </div>

            {/* Rotating ring */}
            <motion.div
              className="absolute inset-0 rounded-full border-2 border-dashed border-white/20"
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            />

            {/* Pulse effect */}
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="absolute inset-0 rounded-full border-2 border-violet-500/30"
                initial={{ scale: 1, opacity: 0.5 }}
                animate={{ scale: 2 + i * 0.3, opacity: 0 }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: i * 0.7,
                  ease: "easeOut"
                }}
              />
            ))}

            {/* Center features in orbit */}
            {centerFeatures.map((feature, idx) => {
              const Icon = feature.icon
              const angle = (feature.angle * Math.PI) / 180
              const radius = 120
              const x = Math.cos(angle) * radius
              const y = Math.sin(angle) * radius

              return (
                <motion.div
                  key={idx}
                  className="absolute"
                  style={{
                    left: '50%',
                    top: '50%',
                    x: x,
                    y: y,
                    transform: 'translate(-50%, -50%)'
                  }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + idx * 0.1 }}
                >
                  <motion.div
                    className="group relative cursor-pointer"
                    whileHover={{ scale: 1.2 }}
                    animate={{
                      rotate: [0, 5, 0, -5, 0]
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      delay: idx * 0.5
                    }}
                  >
                    <div className="rounded-lg bg-white/10 p-3 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all">
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-black/80 px-3 py-1.5 text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      {feature.label}
                    </div>
                  </motion.div>
                </motion.div>
              )
            })}
          </div>
        </motion.div>

        {/* Compliance area cards */}
        {complianceAreas.map((area, idx) => {
          const Icon = area.icon
          const isSelected = selectedCategory === area.id

          return (
            <motion.div
              key={area.id}
              className="absolute cursor-pointer"
              style={area.position}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1 + idx * 0.1, type: "spring" }}
              onMouseEnter={() => setSelectedCategory(area.id)}
              onMouseLeave={() => setSelectedCategory(null)}
            >
              <motion.div
                className={`relative w-52 rounded-xl border backdrop-blur-sm transition-all duration-300 ${
                  isSelected
                    ? 'border-white/40 bg-white/15 shadow-2xl scale-105'
                    : 'border-white/20 bg-white/5'
                }`}
                whileHover={{ scale: 1.05 }}
              >
                {/* Gradient accent */}
                <div className={`absolute inset-0 rounded-xl bg-gradient-to-br ${area.color} opacity-0 transition-opacity ${isSelected ? 'opacity-10' : ''}`} />

                <div className="relative p-5">
                  <div className={`mb-3 inline-flex rounded-lg bg-gradient-to-br ${area.color} p-2.5`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>

                  <h4 className="font-semibold text-white mb-3">{area.title}</h4>

                  {/* Features list */}
                  <motion.ul
                    className="space-y-2"
                    initial={{ height: 0 }}
                    animate={{ height: isSelected ? 'auto' : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {area.features.map((feature, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{
                          opacity: isSelected ? 1 : 0,
                          x: isSelected ? 0 : -10
                        }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-start gap-2 text-xs text-white/70"
                      >
                        <div className="mt-1 h-1 w-1 rounded-full bg-white/50 flex-shrink-0" />
                        <span>{feature}</span>
                      </motion.li>
                    ))}
                  </motion.ul>
                </div>

                {/* Connection line to center */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
                  <motion.line
                    x1="50%"
                    y1="50%"
                    x2={area.position.left ? '200%' : area.position.right ? '-100%' : '50%'}
                    y2={area.position.top ? '200%' : area.position.bottom ? '-100%' : '50%'}
                    stroke={isSelected ? 'rgba(139, 92, 246, 0.4)' : 'rgba(255, 255, 255, 0.1)'}
                    strokeWidth={isSelected ? '2' : '1'}
                    strokeDasharray="4 4"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.8, delay: 1.2 + idx * 0.1 }}
                  />
                </svg>
              </motion.div>
            </motion.div>
          )
        })}
      </div>

      {/* Compliance standards */}
      <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
        {[
          { name: 'SOC 2 Type II', status: 'Ready' },
          { name: 'GDPR', status: 'Compliant' },
          { name: 'HIPAA', status: 'Ready' },
          { name: 'ISO 27001', status: 'In Progress' },
        ].map((standard, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-6 py-3 backdrop-blur-sm"
          >
            <FileCheck className="h-5 w-5 text-green-400" />
            <div>
              <div className="text-sm font-semibold text-white">{standard.name}</div>
              <div className="text-xs text-white/60">{standard.status}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
