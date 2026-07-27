"use client"

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Database, Server, Shield, Cpu, Globe, Zap, Lock, ArrowRight } from 'lucide-react'

interface Node {
  id: string
  label: string
  sublabel: string
  icon: React.ElementType
  x: number
  y: number
  color: string
  stack?: string[]
  metrics?: { label: string; value: string }[]
  layer: string
}

interface Connection {
  from: string
  to: string
  label: string
  protocol: string
  encrypted: boolean
}

export default function ArchitectureDiagram() {
  const [activeNode, setActiveNode] = useState<string | null>(null)
  const [activeConnection, setActiveConnection] = useState<string | null>(null)

  const nodes: Node[] = [
    {
      id: 'client',
      label: 'Client Layer',
      sublabel: 'Web Application',
      icon: Globe,
      x: 50,
      y: 15,
      color: '#60a5fa',
      stack: ['Next.js 14', 'React 18', 'TypeScript', 'Tailwind CSS'],
      metrics: [
        { label: 'Render Time', value: '<100ms' },
        { label: 'Bundle Size', value: '~850KB' },
      ],
      layer: 'Presentation',
    },
    {
      id: 'api',
      label: 'API Gateway',
      sublabel: 'Request Router',
      icon: Server,
      x: 50,
      y: 30,
      color: '#a78bfa',
      stack: ['Express.js', 'Socket.io', 'WebSocket', 'Rate Limiter'],
      metrics: [
        { label: 'Throughput', value: '10k req/s' },
        { label: 'Latency p95', value: '45ms' },
      ],
      layer: 'Application',
    },
    {
      id: 'auth',
      label: 'Authentication',
      sublabel: 'Identity & Access',
      icon: Shield,
      x: 15,
      y: 55,
      color: '#f59e0b',
      stack: ['NextAuth.js', 'Google OAuth', 'JWT', 'Session Store'],
      metrics: [
        { label: 'Auth Time', value: '<200ms' },
        { label: 'Security', value: 'MFA Ready' },
      ],
      layer: 'Security',
    },
    {
      id: 'proxy',
      label: 'AI Proxy',
      sublabel: 'Provider Router',
      icon: Cpu,
      x: 50,
      y: 55,
      color: '#34d399',
      stack: ['Multi-Provider', 'Cost Tracker', 'Load Balancer', 'Fallback'],
      metrics: [
        { label: 'Providers', value: '7 Active' },
        { label: 'Uptime', value: '99.9%' },
      ],
      layer: 'Application',
    },
    {
      id: 'db',
      label: 'Database',
      sublabel: 'Data Persistence',
      icon: Database,
      x: 85,
      y: 55,
      color: '#ec4899',
      stack: ['PostgreSQL 16', 'Prisma ORM', 'Connection Pool', 'Replicas'],
      metrics: [
        { label: 'Query Time', value: '<10ms' },
        { label: 'Storage', value: 'ACID' },
      ],
      layer: 'Data',
    },
    {
      id: 'providers',
      label: 'AI Providers',
      sublabel: 'External APIs',
      icon: Zap,
      x: 50,
      y: 80,
      color: '#06b6d4',
      stack: ['OpenAI', 'Anthropic', 'Google', 'xAI'],
      metrics: [
        { label: 'Latency', value: '~2s' },
        { label: 'Failover', value: 'Auto' },
      ],
      layer: 'External',
    },
  ]

  const connections: Connection[] = [
    { from: 'client', to: 'api', label: 'HTTPS Request', protocol: 'TLS 1.3', encrypted: true },
    { from: 'api', to: 'auth', label: 'Verify Session', protocol: 'JWT', encrypted: true },
    { from: 'api', to: 'proxy', label: 'Route Request', protocol: 'HTTP/2', encrypted: false },
    { from: 'api', to: 'db', label: 'Store Data', protocol: 'TCP', encrypted: true },
    { from: 'proxy', to: 'providers', label: 'AI API Call', protocol: 'HTTPS', encrypted: true },
    { from: 'proxy', to: 'db', label: 'Log Usage', protocol: 'TCP', encrypted: true },
  ]

  const getConnection = (from: Node, to: Node) => {
    const x1 = from.x
    const y1 = from.y
    const x2 = to.x
    const y2 = to.y
    const midY = (y1 + y2) / 2

    return `M ${x1},${y1} C ${x1},${midY} ${x2},${midY} ${x2},${y2}`
  }

  const findNode = (id: string) => nodes.find((n) => n.id === id)!

  return (
    <div className="relative min-h-[700px] w-full overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-black/60 via-gray-900/60 to-black/60 p-8 backdrop-blur-xl">
      {/* Header */}
      <div className="absolute left-8 top-8 z-20">
        <h3 className="mb-1 text-2xl font-bold text-white">System Architecture</h3>
        <p className="text-sm text-white/50">
          Hover: <span className="text-cyan-400">Node</span> = All connections • <span className="text-cyan-400">Line</span> = Single flow
        </p>
      </div>

      {/* Layer Labels */}
      <div className="absolute right-8 top-8 z-20 space-y-2 text-right">
        {['Presentation', 'Application', 'Security', 'Data', 'External'].map((layer, i) => (
          <div
            key={layer}
            className={`text-xs font-medium transition-opacity ${
              activeNode && findNode(activeNode)?.layer === layer ? 'text-white' : 'text-white/30'
            }`}
          >
            {layer}
          </div>
        ))}
      </div>

      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
        <defs>
          {/* Glow filters */}
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Arrow marker */}
          <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
            <polygon points="0 0, 10 3, 0 6" fill="rgba(255,255,255,0.3)" />
          </marker>
        </defs>

        {/* Connections */}
        <g>
          {connections.map((conn, i) => {
            const fromNode = findNode(conn.from)
            const toNode = findNode(conn.to)
            const isActive = activeNode === conn.from || activeNode === conn.to
            const isConnectionActive = activeConnection === `${conn.from}-${conn.to}`
            const connId = `${conn.from}-${conn.to}`

            return (
              <g
                key={i}
                onMouseEnter={() => setActiveConnection(connId)}
                onMouseLeave={() => setActiveConnection(null)}
                className="cursor-pointer"
              >
                {/* Base connection line */}
                <motion.path
                  d={getConnection(fromNode, toNode)}
                  fill="none"
                  stroke={isActive || isConnectionActive ? fromNode.color : 'rgba(255,255,255,0.1)'}
                  strokeWidth={isActive || isConnectionActive ? 0.4 : 0.2}
                  markerEnd={isActive || isConnectionActive ? 'url(#arrowhead)' : ''}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 1, delay: i * 0.15 }}
                  filter={isActive || isConnectionActive ? 'url(#glow)' : ''}
                />

                {/* Animated data particles - Consistent design */}
                {(isActive || isConnectionActive) && (
                  <>
                    {/* Primary particle - consistent cyan color for data */}
                    <motion.circle r="0.6" fill="#06b6d4" filter="url(#glow)" opacity="0.9">
                      <animateMotion dur="2s" repeatCount="indefinite">
                        <mpath href={`#path-${i}`} />
                      </animateMotion>
                    </motion.circle>

                    {/* Secondary particle - trailing white particle */}
                    <motion.circle r="0.4" fill="white" opacity="0.7">
                      <animateMotion dur="2s" repeatCount="indefinite" begin="0.4s">
                        <mpath href={`#path-${i}`} />
                      </animateMotion>
                    </motion.circle>

                    {/* Tertiary particle - subtle third particle for depth */}
                    <motion.circle r="0.25" fill="#60a5fa" opacity="0.5">
                      <animateMotion dur="2s" repeatCount="indefinite" begin="0.8s">
                        <mpath href={`#path-${i}`} />
                      </animateMotion>
                    </motion.circle>

                    <path id={`path-${i}`} d={getConnection(fromNode, toNode)} fill="none" />
                  </>
                )}

                {/* Connection label */}
                {isConnectionActive && (
                  <g>
                    <foreignObject
                      x={(fromNode.x + toNode.x) / 2 - 15}
                      y={(fromNode.y + toNode.y) / 2 - 3}
                      width="30"
                      height="6"
                    >
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex items-center justify-center"
                      >
                        <div className="rounded-full bg-black/90 px-2 py-0.5 backdrop-blur-sm">
                          <div className="flex items-center gap-1 text-[0.6rem] font-medium text-white">
                            {conn.encrypted && <Lock className="h-2 w-2 text-green-400" />}
                            <span>{conn.protocol}</span>
                          </div>
                        </div>
                      </motion.div>
                    </foreignObject>
                  </g>
                )}
              </g>
            )
          })}
        </g>

        {/* Nodes */}
        <g>
          {nodes.map((node, i) => {
            const Icon = node.icon
            const isActive = activeNode === node.id

            return (
              <g
                key={node.id}
                onMouseEnter={() => setActiveNode(node.id)}
                onMouseLeave={() => setActiveNode(null)}
                className="cursor-pointer"
              >
                {/* Outer glow ring */}
                {isActive && (
                  <motion.circle
                    cx={node.x}
                    cy={node.y}
                    r="5"
                    fill="none"
                    stroke={node.color}
                    strokeWidth="0.2"
                    opacity="0.4"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.1, 0.4] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                )}

                {/* Node background */}
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r="3.5"
                  fill="rgba(0,0,0,0.9)"
                  stroke={node.color}
                  strokeWidth="0.4"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  whileHover={{ scale: 1.15 }}
                  transition={{ duration: 0.3, delay: i * 0.1 }}
                  filter={isActive ? 'url(#glow)' : ''}
                />

                {/* Inner pulse */}
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r="2"
                  fill={node.color}
                  opacity="0.3"
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.3, 0.6, 0.3],
                  }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                />
              </g>
            )
          })}
        </g>
      </svg>

      {/* Node labels and info cards */}
      {nodes.map((node) => {
        const Icon = node.icon
        const isActive = activeNode === node.id

        return (
          <motion.div
            key={node.id}
            className="pointer-events-none absolute"
            style={{
              left: `${node.x}%`,
              top: `${node.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {/* Always visible label */}
            <div className="mb-20 text-center">
              <div className="text-xs font-semibold text-white">{node.label}</div>
              <div className="text-[0.65rem] text-white/50">{node.sublabel}</div>
            </div>

            {/* Expanded info card on hover - Compact */}
            <AnimatePresence>
              {isActive && (
                <motion.div
                  className="pointer-events-auto absolute left-full top-1/2 ml-6 w-56 -translate-y-1/2 rounded-lg border border-white/20 bg-black/95 p-3 backdrop-blur-xl shadow-2xl"
                  initial={{ opacity: 0, x: -10, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  style={{
                    // Position to left for right-side nodes
                    ...(node.x > 70 ? { left: 'auto', right: 'full', marginLeft: 0, marginRight: '1.5rem', transform: 'translateY(-50%)' } : {})
                  }}
                >
                  {/* Compact Header */}
                  <div className="mb-2 flex items-center gap-2 border-b border-white/10 pb-2">
                    <div className="rounded p-1.5" style={{ backgroundColor: `${node.color}20` }}>
                      <Icon className="h-4 w-4" style={{ color: node.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-white truncate">{node.label}</div>
                      <div className="text-[0.6rem] text-white/50 truncate">{node.sublabel}</div>
                    </div>
                  </div>

                  {/* Compact Metrics */}
                  {node.metrics && (
                    <div className="mb-2 grid grid-cols-2 gap-1.5">
                      {node.metrics.map((metric, i) => (
                        <div key={i} className="rounded bg-white/5 p-1.5">
                          <div className="text-[0.6rem] text-white/50">{metric.label}</div>
                          <div className="text-xs font-semibold text-white">{metric.value}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Compact Tech Stack */}
                  {node.stack && (
                    <div>
                      <div className="mb-1 text-[0.6rem] font-medium text-white/50">Stack:</div>
                      <div className="flex flex-wrap gap-1">
                        {node.stack.slice(0, 4).map((tech, i) => (
                          <span
                            key={i}
                            className="rounded bg-white/10 px-1.5 py-0.5 text-[0.6rem] text-white/70"
                          >
                            {tech}
                          </span>
                        ))}
                        {node.stack.length > 4 && (
                          <span className="rounded bg-white/10 px-1.5 py-0.5 text-[0.6rem] text-white/50">
                            +{node.stack.length - 4}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Side arrow pointer */}
                  <div
                    className={`absolute top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 border border-white/20 ${
                      node.x > 70 ? 'right-0 translate-x-1/2 border-r border-t' : 'left-0 -translate-x-1/2 border-b border-l'
                    }`}
                    style={{ backgroundColor: 'rgba(0,0,0,0.95)' }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )
      })}

      {/* Legend */}
      <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 items-center gap-6 rounded-full border border-white/10 bg-black/60 px-6 py-3 text-xs text-white/50 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 animate-pulse rounded-full bg-blue-400" />
          <span>Active Node</span>
        </div>
        <div className="flex items-center gap-2">
          <Lock className="h-3 w-3 text-green-400" />
          <span>Encrypted</span>
        </div>
        <div className="flex items-center gap-2">
          <ArrowRight className="h-3 w-3" />
          <span>Data Flow</span>
        </div>
      </div>
    </div>
  )
}
