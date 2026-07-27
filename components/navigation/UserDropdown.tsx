import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
    LayoutDashboard,
    User,
    Settings,
    Key,
    CreditCard,
    LogOut,
    ChevronDown
} from 'lucide-react'
import { Session } from 'next-auth'

interface UserDropdownProps {
    session: Session | null
    isOpen: boolean
    onToggle: () => void
    onSignOut: () => void
}

export function UserDropdown({
    session,
    isOpen,
    onToggle,
    onSignOut
}: UserDropdownProps) {
    if (!session?.user) return null

    return (
        <div className="relative">
            <button
                onClick={onToggle}
                className="flex items-center gap-2 p-2 text-gray-300 hover:bg-gray-800/50 rounded-lg transition-colors"
            >
                <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                    {session.user.name?.[0] || session.user.email?.[0] || 'U'}
                </div>
                <ChevronDown className="w-4 h-4 text-gray-400" />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full right-0 mt-1 w-56 bg-gray-900/95 backdrop-blur-xl rounded-lg shadow-xl border border-gray-800 py-1 z-[100]"
                    >
                        <div className="px-4 py-2 border-b border-gray-800">
                            <p className="text-sm font-medium text-white">
                                {session.user.name || 'User'}
                            </p>
                            <p className="text-xs text-gray-400 truncate">
                                {session.user.email}
                            </p>
                        </div>
                        <Link
                            href="/dashboard"
                            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800/50 hover:text-white"
                        >
                            <LayoutDashboard className="w-4 h-4" />
                            <span>Dashboard</span>
                        </Link>
                        <Link
                            href="/profile"
                            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800/50 hover:text-white"
                        >
                            <User className="w-4 h-4" />
                            <span>Profile</span>
                        </Link>
                        <Link
                            href="/settings"
                            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800/50 hover:text-white"
                        >
                            <Settings className="w-4 h-4" />
                            <span>Settings</span>
                        </Link>
                        <Link
                            href="/settings/api-keys"
                            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800/50 hover:text-white"
                        >
                            <Key className="w-4 h-4" />
                            <span>API Keys</span>
                        </Link>
                        <Link
                            href="/billing"
                            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800/50 hover:text-white"
                        >
                            <CreditCard className="w-4 h-4" />
                            <span>Billing</span>
                        </Link>
                        <div className="border-t border-gray-800 mt-1 pt-1">
                            <button
                                onClick={onSignOut}
                                className="flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 w-full text-left"
                            >
                                <LogOut className="w-4 h-4" />
                                <span>Sign Out</span>
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
