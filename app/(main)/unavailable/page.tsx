import { AlertTriangle, ArrowLeft, Home } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function UnavailablePage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-violet-950 to-gray-900 flex items-center justify-center p-4">
            <div className="max-w-md w-full text-center">
                {/* Icon */}
                <div className="w-20 h-20 mx-auto mb-8 bg-amber-500/20 backdrop-blur-xl border border-amber-500/30 rounded-2xl flex items-center justify-center">
                    <AlertTriangle className="w-10 h-10 text-amber-500" />
                </div>

                {/* Title */}
                <h1 className="text-3xl font-bold text-white mb-4">
                    Page Temporarily Unavailable
                </h1>

                {/* Description */}
                <p className="text-gray-400 mb-8">
                    This page is currently disabled by the administrator.
                    It may be under maintenance or temporarily restricted.
                </p>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button asChild variant="outline" className="border-white/20 text-white hover:bg-white/10">
                        <Link href="javascript:history.back()">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Go Back
                        </Link>
                    </Button>
                    <Button asChild className="bg-violet-500 hover:bg-violet-600">
                        <Link href="/">
                            <Home className="w-4 h-4 mr-2" />
                            Home
                        </Link>
                    </Button>
                </div>

                {/* Contact */}
                <p className="text-gray-500 text-sm mt-8">
                    If you believe this is an error, please{' '}
                    <Link href="/sales" className="text-violet-400 hover:underline">contact support</Link>.
                </p>
            </div>
        </div>
    )
}
