import { Metadata } from 'next'
import { LimitationsClient } from './limitations-client'

export const metadata: Metadata = {
    title: 'Platform Limitations & API Capabilities | AI Cost Guardian',
    description: 'Detailed overview of AI provider API capabilities, limitations, and documentation links.',
}

export default function LimitationsPage() {
    return <LimitationsClient />
}
