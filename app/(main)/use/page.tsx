import Link from 'next/link'
import { Metadata } from 'next'
import {
    BookOpen,
    ChevronRight,
    Search,
    LayoutDashboard,
    Shield,
    Users,
    Building2,
    CreditCard,
    Key,
    Sparkles,
    Brain,
    Bell,
    FileText,
    Lock,
    Puzzle,
} from 'lucide-react'
import { getOrderedTutorials } from '@/lib/tutorials'

export const metadata: Metadata = {
    title: 'How to Use - Tutorials & Guides | AI Cost Guardian',
    description: 'Learn how to use AI Cost Guardian with step-by-step tutorials, FAQs, and helpful guides.',
}

// Map strings to Icon components
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    'LayoutDashboard': LayoutDashboard,
    'Shield': Shield,
    'Users': Users,
    'Building2': Building2,
    'CreditCard': CreditCard,
    'Key': Key,
    'Sparkles': Sparkles,
    'Brain': Brain,
    'Bell': Bell,
    'FileText': FileText,
    'Lock': Lock,
    'Puzzle': Puzzle,
}

export default function UsePage() {
    const tutorialList = getOrderedTutorials()

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900">
            {/* Header */}
            <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <BookOpen className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                        How to Use AI Cost Guardian
                    </h1>
                    <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                        Step-by-step tutorials, frequently asked questions, and helpful guides to get the most out of your AI cost management.
                    </p>
                </div>
            </header>

            {/* Tutorial Grid */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {tutorialList.map((tutorial) => (
                        <Link
                            key={tutorial.id}
                            href={`/use/${tutorial.slug}`}
                            className="group bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-800 hover:shadow-lg hover:border-indigo-500/50 transition-all"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                                    {(() => {
                                        const Icon = tutorial.icon ? iconMap[tutorial.icon] || BookOpen : BookOpen
                                        return <Icon className="w-6 h-6 text-white" />
                                    })()}
                                </div>
                                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs rounded-full">
                                    {tutorial.category}
                                </span>
                            </div>

                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                {tutorial.title}
                            </h2>

                            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                                {tutorial.description}
                            </p>

                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500 dark:text-gray-500">
                                    {tutorial.steps.length} steps • {tutorial.faqs.length} FAQs
                                </span>
                                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
                            </div>
                        </Link>
                    ))}
                </div>

                {tutorialList.length === 0 && (
                    <div className="text-center py-12">
                        <p className="text-gray-500 dark:text-gray-400">No tutorials available yet.</p>
                    </div>
                )}
            </main>
        </div>
    )
}
