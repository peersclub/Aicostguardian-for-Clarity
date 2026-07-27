import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { LogOut, Home } from 'lucide-react'
import { NavItem } from './NavigationItems'

interface MobileMenuProps {
    isOpen: boolean
    onClose: () => void
    navigationItems: NavItem[]
    status: 'authenticated' | 'loading' | 'unauthenticated'
    onSignOut: () => void
}

export function MobileMenu({
    isOpen,
    onClose,
    navigationItems,
    status,
    onSignOut
}: MobileMenuProps) {
    const pathname = usePathname()

    const isActive = (href: string) => {
        if (href === '/') return pathname === '/'
        if (href === '#') return false
        return pathname.startsWith(href)
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="md:hidden bg-gray-900 border-t border-gray-800"
                >
                    <div className="px-4 py-4 space-y-1">
                        {pathname !== '/' && (
                            <Link
                                href="/"
                                onClick={onClose}
                                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-300 hover:bg-gray-800/50 hover:text-white transition-all"
                            >
                                <Home className="w-4 h-4" />
                                <span>Home</span>
                            </Link>
                        )}

                        {navigationItems.map((item) => (
                            <div key={item.label}>
                                {!item.children ? (
                                    <Link
                                        href={item.href}
                                        onClick={onClose}
                                        className={`
                      flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all
                      ${isActive(item.href)
                                                ? 'bg-violet-900/50 text-violet-300 border border-violet-500/30'
                                                : 'text-gray-300 hover:bg-gray-800/50 hover:text-white'
                                            }
                    `}
                                    >
                                        <item.icon className="w-4 h-4" />
                                        <span>{item.label}</span>
                                        {item.badge && (
                                            <span className={`ml-auto px-1.5 py-0.5 text-xs font-semibold rounded ${item.badge === 'Live'
                                                    ? 'bg-green-500/20 text-green-400'
                                                    : item.badge === 'Pro'
                                                        ? 'bg-gradient-to-r from-violet-500/20 to-purple-500/20 text-violet-300'
                                                        : 'bg-gray-700 text-gray-300'
                                                }`}>
                                                {item.badge}
                                            </span>
                                        )}
                                    </Link>
                                ) : (
                                    <>
                                        <div className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-300">
                                            <item.icon className="w-4 h-4" />
                                            <span>{item.label}</span>
                                        </div>
                                        <div className="ml-7 mt-1 space-y-1">
                                            {item.children.map((child) => (
                                                <Link
                                                    key={child.label}
                                                    href={child.href}
                                                    onClick={onClose}
                                                    className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-400 hover:text-white"
                                                >
                                                    <child.icon className="w-3 h-3" />
                                                    <span>{child.label}</span>
                                                    {child.badge && (
                                                        <span className={`ml-auto px-1.5 py-0.5 text-xs font-semibold rounded ${child.badge === 'Live'
                                                                ? 'bg-green-500/20 text-green-400'
                                                                : child.badge === 'Try Now'
                                                                    ? 'bg-violet-500/20 text-violet-300'
                                                                    : child.badge === 'Coming Soon'
                                                                        ? 'bg-gray-700 text-gray-400'
                                                                        : 'bg-red-500/20 text-red-400'
                                                            }`}>
                                                            {child.badge}
                                                        </span>
                                                    )}
                                                </Link>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>
                        ))}

                        {status === 'authenticated' ? (
                            <div className="border-t border-gray-800 pt-3 mt-3">
                                <button
                                    onClick={() => {
                                        onSignOut()
                                        onClose()
                                    }}
                                    className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-red-400 hover:bg-red-500/10 rounded-lg w-full"
                                >
                                    <LogOut className="w-4 h-4" />
                                    <span>Sign Out</span>
                                </button>
                            </div>
                        ) : (
                            <div className="border-t border-gray-800 pt-3 mt-3 space-y-2">
                                <Link
                                    href="/auth/signin"
                                    onClick={onClose}
                                    className="block px-3 py-2 text-sm font-medium text-center text-gray-300 hover:text-white border border-gray-700 rounded-lg"
                                >
                                    Sign In
                                </Link>
                                <Link
                                    href="/auth/signup"
                                    onClick={onClose}
                                    className="block px-3 py-2 text-sm font-medium text-center text-white bg-gradient-to-r from-violet-600 to-purple-600 rounded-lg"
                                >
                                    Get Started
                                </Link>
                            </div>
                        )}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
