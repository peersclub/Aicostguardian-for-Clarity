"use client"

import { Suspense, useMemo, useState, useRef } from 'react'
import dynamic from 'next/dynamic'
import { motion, AnimatePresence } from 'framer-motion'
import { Shield, Server, Boxes, Lock, BarChart3 } from 'lucide-react'
import * as THREE from 'three'

const Canvas = dynamic(() => import('@react-three/fiber').then(m => m.Canvas), { ssr: false })
const Drei = {
  OrbitControls: dynamic(() => import('@react-three/drei').then(m => m.OrbitControls), { ssr: false }),
  Float: dynamic(() => import('@react-three/drei').then(m => m.Float), { ssr: false }),
  Stars: dynamic(() => import('@react-three/drei').then(m => m.Stars), { ssr: false }),
  Html: dynamic(() => import('@react-three/drei').then(m => m.Html), { ssr: false }),
}

interface NodeData {
  key: number
  pos: [number, number, number]
  color: string
  size: number
  feature?: {
    title: string
    icon: React.ElementType
  }
}

function InteractiveNodes({ onNodeClick }: { onNodeClick: (node: NodeData) => void }) {
  const features = [
    { title: 'Security', icon: Shield },
    { title: 'Scale', icon: Server },
    { title: 'Extensibility', icon: Boxes },
    { title: 'Governance', icon: Lock },
    { title: 'Observability', icon: BarChart3 },
  ]

  const nodes = useMemo((): NodeData[] => {
    const featureNodes: NodeData[] = features.map((feature, i) => ({
      key: i,
      pos: [
        Math.cos((i * 2 * Math.PI) / features.length) * 3,
        Math.sin((i * 2 * Math.PI) / features.length) * 1.5,
        -1,
      ] as [number, number, number],
      color: ['#a78bfa', '#60a5fa', '#34d399', '#f59e0b', '#ec4899'][i],
      size: 0.2,
      feature,
    }))

    const regularNodes: NodeData[] = Array.from({ length: 23 }).map((_, i) => ({
      key: i + 5,
      pos: [
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 3,
        (Math.random() - 0.5) * 4,
      ] as [number, number, number],
      color: i % 3 === 0 ? '#a78bfa' : i % 3 === 1 ? '#60a5fa' : '#34d399',
      size: 0.08 + Math.random() * 0.1,
    }))

    return [...featureNodes, ...regularNodes]
  }, [features])

  return (
    <group>
      {nodes.map(n => (
        <mesh
          key={n.key}
          position={n.pos}
          onClick={() => n.feature && onNodeClick(n)}
          onPointerOver={(e) => {
            e.stopPropagation()
            if (n.feature) {
              document.body.style.cursor = 'pointer'
            }
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'default'
          }}
        >
          <sphereGeometry args={[n.size, 16, 16]} />
          <meshStandardMaterial
            color={n.color}
            emissive={n.color}
            emissiveIntensity={n.feature ? 0.5 : 0.3}
            roughness={0.4}
            metalness={0.3}
          />
        </mesh>
      ))}
      {/* Data particles flowing */}
      {Array.from({ length: 12 }).map((_, i) => (
        <DataParticle key={`particle-${i}`} delay={i * 0.5} />
      ))}
    </group>
  )
}

function DataParticle({ delay }: { delay: number }) {
  const ref = useRef<THREE.Mesh>(null)

  return (
    <mesh ref={ref} position={[Math.random() * 6 - 3, Math.random() * 3 - 1.5, Math.random() * 3 - 1.5]}>
      <sphereGeometry args={[0.03, 8, 8]} />
      <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1} />
    </mesh>
  )
}

export default function Hero3D() {
  const [selectedNode, setSelectedNode] = useState<NodeData | null>(null)

  const handleNodeClick = (node: NodeData) => {
    setSelectedNode(node)
    setTimeout(() => setSelectedNode(null), 3000) // Auto-close after 3s
  }

  return (
    <div className="relative mx-auto mt-8 h-[400px] w-full max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-black/20">
      <Suspense fallback={<div className="flex h-full items-center justify-center text-white/60">Loading 3D…</div>}>
        <Canvas camera={{ position: [0, 1.2, 6], fov: 50 }} dpr={[1, 1.8]}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 5, 5]} intensity={1} />
          <Drei.Stars radius={25} depth={40} count={5000} factor={4} fade speed={1} />
          <Drei.Float speed={1.5} rotationIntensity={0.4} floatIntensity={0.6}>
            <InteractiveNodes onNodeClick={handleNodeClick} />
          </Drei.Float>
          <Drei.OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.3} />
        </Canvas>
      </Suspense>

      {/* Interaction hint */}
      <motion.div
        className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-4 py-2 text-xs text-white/60 backdrop-blur-sm"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
      >
        Click the colored nodes to explore
      </motion.div>

      {/* Feature popup */}
      <AnimatePresence>
        {selectedNode?.feature && (
          <motion.div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/20 bg-black/90 p-6 backdrop-blur-xl"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl p-3" style={{ backgroundColor: `${selectedNode.color}30` }}>
                <selectedNode.feature.icon className="h-8 w-8" style={{ color: selectedNode.color }} />
              </div>
              <div>
                <h4 className="text-lg font-semibold text-white">{selectedNode.feature.title}</h4>
                <p className="text-sm text-white/60">Enterprise-grade implementation</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
