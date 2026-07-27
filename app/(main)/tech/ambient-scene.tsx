"use client"

import { memo, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

// Lightweight ambient canvas scene with subtle particles and orbits
export default memo(function AmbientScene() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10">
      <NoiseLayer />
      <OrbitalParticles />
      <GridGlow />
    </div>
  )
})

function NoiseLayer() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(147,51,234,0.12),transparent_60%),radial-gradient(ellipse_at_bottom,rgba(56,189,248,0.12),transparent_55%)]" />
  )
}

function GridGlow() {
  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(0deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:60px_60px] opacity-30" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05),transparent_60%)]" />
    </div>
  )
}

function OrbitalParticles() {
  const count = 14
  return (
    <div className="absolute inset-0">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute h-2 w-2 rounded-full"
          style={{
            background:
              i % 3 === 0 ? 'rgba(147,51,234,0.6)' : i % 3 === 1 ? 'rgba(99,102,241,0.6)' : 'rgba(56,189,248,0.6)',
            top: `${15 + (i * 6) % 70}%`,
            left: `${10 + (i * 8) % 80}%`,
            filter: 'blur(0.5px)'
          }}
          animate={{
            y: [0, -8, 0, 8, 0],
            x: [0, 6, 0, -6, 0],
            opacity: [0.5, 1, 0.7, 1, 0.5],
          }}
          transition={{ duration: 8 + (i % 5), repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  )
}
