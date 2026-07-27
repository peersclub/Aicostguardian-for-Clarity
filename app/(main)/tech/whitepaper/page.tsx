import type { Metadata } from 'next'
import dynamic from 'next/dynamic'

export const metadata: Metadata = {
  title: 'AI Cost Guardian Whitepaper | Enterprise Architecture & Security',
  description:
    'Deep technical whitepaper on AI Cost Guardian: multi-tenant isolation, encryption, provider abstraction, background jobs, observability, governance and compliance.',
  openGraph: {
    title: 'AI Cost Guardian Whitepaper',
    description: 'Enterprise architecture & security whitepaper',
    url: 'https://aicostguardian.com/tech/whitepaper',
  },
}

const WhitepaperClient = dynamic(() => import('./whitepaper-client'), { ssr: false })

export default function WhitepaperPage() {
  return (
    <main className="min-h-[100dvh] bg-gradient-to-b from-[#0a0a0a] via-[#0b0b14] to-[#0f0a16] text-white">
      <WhitepaperClient />
    </main>
  )
}
