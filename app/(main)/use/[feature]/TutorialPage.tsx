'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
    ChevronDown,
    ExternalLink,
    Shield,
    Users,
    Building2,
    Lock,
    Lightbulb,
    HelpCircle,
    MessageSquare,
    ArrowLeft,
    Check,
    Search,
    LayoutDashboard,
    BarChart3,
    Key,
    Bell,
    FileText,
    Loader2,
} from 'lucide-react'
import { Tutorial, FAQ } from '@/lib/tutorials/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'

// Icon mapping for shortcuts
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    Shield,
    Users,
    Building2,
    Lock,
    LayoutDashboard,
    BarChart3,
    Key,
    Bell,
    FileText,
}

// Helper to render markdown-style content
function renderContent(content: string) {
    // Split into paragraphs
    const paragraphs = content.split('\n\n')

    return paragraphs.map((para, i) => {
        // Check if it's a list (lines starting with -)
        if (para.includes('\n-') || para.startsWith('-')) {
            const lines = para.split('\n')
            const listItems = lines.filter(l => l.trim().startsWith('-'))
            const intro = lines.find(l => !l.trim().startsWith('-') && l.trim())

            return (
                <div key={i}>
                    {intro && <p className="mb-2">{formatText(intro)}</p>}
                    <ul className="space-y-1.5 ml-1">
                        {listItems.map((item, j) => (
                            <li key={j} className="flex gap-2">
                                <span className="text-indigo-500 mt-1">•</span>
                                <span>{formatText(item.replace(/^-\s*/, ''))}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )
        }

        // Regular paragraph
        return <p key={i}>{formatText(para)}</p>
    })
}

// Format inline text (bold, code)
function formatText(text: string): React.ReactNode {
    // Split by **bold** markers
    const parts = text.split(/(\*\*[^*]+\*\*)/g)

    return parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return (
                <strong key={i} className="font-semibold text-gray-900 dark:text-white">
                    {part.slice(2, -2)}
                </strong>
            )
        }
        return part
    })
}

interface TutorialPageProps {
    tutorial: Tutorial
}

export default function TutorialPage({ tutorial }: TutorialPageProps) {
    const [expandedFaq, setExpandedFaq] = useState<string | null>(null)
    const [faqSearch, setFaqSearch] = useState('')
    const [showTicketForm, setShowTicketForm] = useState(false)
    const [selectedFaqForTicket, setSelectedFaqForTicket] = useState<FAQ | null>(null)

    const filteredFaqs = tutorial.faqs.filter(
        faq =>
            faq.question.toLowerCase().includes(faqSearch.toLowerCase()) ||
            faq.answer.toLowerCase().includes(faqSearch.toLowerCase())
    )

    return (
        <div className="min-h-screen bg-white dark:bg-gray-950">
            {/* Simple Header */}
            <header className="sticky top-0 z-40 bg-white/95 dark:bg-gray-950/95 backdrop-blur border-b border-gray-200 dark:border-gray-800">
                <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
                    <Link
                        href="/use"
                        className="p-2 -ml-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    </Link>
                    <div className="flex-1 min-w-0">
                        <h1 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                            {tutorial.title}
                        </h1>
                    </div>
                </div>
            </header>

            <main className="max-w-3xl mx-auto px-4 py-6 pb-24">
                {/* Hero Section */}
                <section className="mb-8">
                    <p className="text-gray-600 dark:text-gray-400 text-base leading-relaxed">
                        {tutorial.description}
                    </p>
                </section>

                {/* Quick Links */}
                {tutorial.shortcuts.length > 0 && (
                    <section className="mb-8">
                        <div className="flex gap-2 flex-wrap">
                            {tutorial.shortcuts.slice(0, 4).map((shortcut) => {
                                const Icon = shortcut.icon ? iconMap[shortcut.icon] || ExternalLink : ExternalLink
                                return (
                                    <Link
                                        key={shortcut.url}
                                        href={shortcut.url}
                                        className="inline-flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors"
                                    >
                                        <Icon className="w-4 h-4" />
                                        {shortcut.label}
                                    </Link>
                                )
                            })}
                        </div>
                    </section>
                )}

                {/* Steps - Simple Vertical List */}
                <section className="mb-10">
                    <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-4">
                        Step by Step
                    </h2>
                    <div className="space-y-4">
                        {tutorial.steps.map((step, index) => (
                            <div
                                key={step.id}
                                className="bg-gray-50 dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800"
                            >
                                <div className="flex gap-4">
                                    {/* Step Number */}
                                    <div className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                                        {index + 1}
                                    </div>

                                    {/* Step Content */}
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-3">
                                            {step.title}
                                        </h3>
                                        <div className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed space-y-3">
                                            {renderContent(step.content)}
                                        </div>

                                        {/* Tip */}
                                        {step.tip && (
                                            <div className="mt-3 flex gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                                                <Lightbulb className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                                                <p className="text-sm text-amber-800 dark:text-amber-200">{step.tip}</p>
                                            </div>
                                        )}

                                        {/* Action Button */}
                                        {step.actionUrl && (
                                            <Link
                                                href={step.actionUrl}
                                                className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                                            >
                                                {step.actionLabel || 'Go to page'}
                                                <ExternalLink className="w-3.5 h-3.5" />
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* FAQs - Collapsible */}
                <section className="mb-10">
                    <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-4">
                        Frequently Asked Questions
                    </h2>

                    {/* Search */}
                    <div className="relative mb-4">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                            placeholder="Search questions..."
                            value={faqSearch}
                            onChange={(e) => setFaqSearch(e.target.value)}
                            className="pl-9 h-10 bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800"
                        />
                    </div>

                    <div className="space-y-2">
                        {filteredFaqs.map((faq) => (
                            <div
                                key={faq.id}
                                className="bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden"
                            >
                                <button
                                    onClick={() => setExpandedFaq(expandedFaq === faq.id ? null : faq.id)}
                                    className="w-full flex items-start justify-between p-4 text-left"
                                >
                                    <span className="font-medium text-gray-900 dark:text-white text-sm pr-4">
                                        {faq.question}
                                    </span>
                                    <ChevronDown
                                        className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform ${expandedFaq === faq.id ? 'rotate-180' : ''
                                            }`}
                                    />
                                </button>
                                <AnimatePresence>
                                    {expandedFaq === faq.id && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="overflow-hidden"
                                        >
                                            <div className="px-4 pb-4">
                                                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                                                    {faq.answer}
                                                </p>
                                                <button
                                                    onClick={() => {
                                                        setSelectedFaqForTicket(faq)
                                                        setShowTicketForm(true)
                                                    }}
                                                    className="mt-3 text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
                                                >
                                                    Still need help? Contact support →
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ))}
                    </div>

                    {filteredFaqs.length === 0 && (
                        <p className="text-center text-gray-500 dark:text-gray-400 py-6 text-sm">
                            No matching questions found.
                        </p>
                    )}
                </section>
            </main>

            {/* Floating Help Button */}
            <div className="fixed bottom-6 right-6 z-50">
                <Button
                    onClick={() => setShowTicketForm(true)}
                    className="rounded-full w-14 h-14 shadow-lg bg-indigo-600 hover:bg-indigo-700"
                >
                    <MessageSquare className="w-6 h-6" />
                </Button>
            </div>

            {/* Ticket Form Modal */}
            <AnimatePresence>
                {showTicketForm && (
                    <SupportTicketModal
                        feature={tutorial.slug}
                        faq={selectedFaqForTicket}
                        onClose={() => {
                            setShowTicketForm(false)
                            setSelectedFaqForTicket(null)
                        }}
                    />
                )}
            </AnimatePresence>
        </div>
    )
}

// Support Ticket Modal
function SupportTicketModal({
    feature,
    faq,
    onClose,
}: {
    feature: string
    faq: FAQ | null
    onClose: () => void
}) {
    const { toast } = useToast()
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: faq ? `Question about: ${faq.question.slice(0, 50)}...` : '',
        message: '',
        priority: 'medium' as const,
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            const res = await fetch('/api/support/ticket', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, feature, faqId: faq?.id }),
            })

            if (!res.ok) throw new Error('Failed')

            toast({
                title: 'Ticket Submitted!',
                description: 'We\'ll get back to you soon.',
            })
            onClose()
        } catch {
            toast({
                title: 'Error',
                description: 'Please try again.',
                variant: 'destructive',
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg bg-white dark:bg-gray-950 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden"
            >
                {/* Header */}
                <div className="p-6 border-b border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        Get Help
                        <span className="text-sm font-normal text-gray-500 dark:text-gray-400 bg-gray-200 dark:bg-gray-800 px-2 py-0.5 rounded-full">Support</span>
                    </h3>
                    {faq ? (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-100 dark:border-indigo-800/50">
                            Re: {faq.question}
                        </p>
                    ) : (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            We're here to help! Fill out the form below and we'll get back to you shortly.
                        </p>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="name" className="text-sm font-medium">Name</Label>
                            <Input
                                id="name"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="h-10 bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 focus:ring-indigo-500"
                                placeholder="Your name"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                required
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="h-10 bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 focus:ring-indigo-500"
                                placeholder="name@company.com"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="subject" className="text-sm font-medium">Subject</Label>
                        <Input
                            id="subject"
                            required
                            value={formData.subject}
                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                            className="h-10 bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 focus:ring-indigo-500"
                            placeholder="What can we help you with?"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="message" className="text-sm font-medium">Message</Label>
                        <Textarea
                            id="message"
                            required
                            rows={4}
                            value={formData.message}
                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                            className="bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 focus:ring-indigo-500 resize-none py-3"
                            placeholder="Please check my last invoice..."
                        />
                    </div>

                    <div className="pt-2 flex gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            className="flex-1 h-11 border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="flex-1 h-11 bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                    Sending...
                                </>
                            ) : 'Send Message'}
                        </Button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    )
}
