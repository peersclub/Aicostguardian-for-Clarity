import type { Metadata } from 'next'
import dynamic from 'next/dynamic'
import { Suspense } from 'react'

export const metadata: Metadata = {
  title: 'The Tech Behind AI Cost Guardian | Enterprise-grade Architecture',
  description:
    'Explore the enterprise-grade architecture of AI Cost Guardian: secure-by-design, compliant, extensible, and built for scale. See how we handle AI providers, cost tracking, and governance in real-time.',
  openGraph: {
    title: 'The Tech Behind AI Cost Guardian',
    description:
      'Secure-by-design, compliant, extensible, and built for scale. Learn how AI Cost Guardian delivers reliable enterprise AI cost management.',
    url: 'https://aicostguardian.com/tech',
  },
}

const TechClient = dynamic(() => import('./tech-client'), { ssr: false })

export default function TechPage() {
  return (
    <main className="relative min-h-[100dvh] w-full overflow-clip bg-gradient-to-b from-[#0a0a0a] via-[#0b0b14] to-[#0f0a16] text-white">
      <Suspense fallback={<div className="p-8 text-center opacity-70">Loading experience…</div>}>
        <TechClient />
      </Suspense>
    </main>
  )
}
