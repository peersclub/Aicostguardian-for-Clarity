import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Home } from 'lucide-react'
import { NavItem } from './NavigationItems'

interface DesktopNavProps {
    navigationItems: NavItem[]
    pathname: string
    activeDropdown: string | null
    setActiveDropdown: (label: string | null) => void
}

export function DesktopNav({
    navigationItems,
    pathname,
    activeDropdown,
    setActiveDropdown
}: DesktopNavProps) {
    const isActive = (href: string) => {
        if (href === '/') return pathname === '/'
        if (href === '#') return false
        return pathname.startsWith(href)
    }

    return (
        <div className="hidden md:flex items-center gap-1">
            {/* Home link for all users */}
            {pathname !== '/' && (
                <Link
                    href="/"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-300 hover:bg-gray-800/50 hover:text-white transition-all"
                >
                    <Home className="w-4 h-4" />
                    <span>Home</span>
                </Link>
            )}

            {navigationItems.map((item) => (
                <div key={item.label} className="relative">
                    {item.children ? (
                        <div
                            onMouseEnter={() => setActiveDropdown(item.label)}
                            onMouseLeave={() => setActiveDropdown(null)}
                        >
                            <button
                                className={`
                  flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all
                  ${item.children.some(child => isActive(child.href)) || isActive(item.href)
                                        ? 'bg-violet-900/50 text-violet-300 border border-violet-500/30'
                                        : 'text-gray-300 hover:bg-gray-800/50 hover:text-white'
                                    }
                `}
                            >
                                <item.icon className="w-4 h-4" />
                                <span>{item.label}</span>
                                {item.badge && (
                                    <span className={`ml-1 px-1.5 py-0.5 text-xs font-semibold rounded ${item.badge === 'Live'
                                        ? 'bg-green-500/20 text-green-400'
                                        : item.badge === 'Pro'
                                            ? 'bg-gradient-to-r from-violet-500/20 to-purple-500/20 text-violet-300 border border-violet-500/30'
                                            : 'bg-gray-700 text-gray-300'
                                        }`}>
                                        {item.badge}
                                    </span>
                                )}
                                <ChevronDown className={`w-3 h-3 transition-transform ${activeDropdown === item.label ? 'rotate-180' : ''
                                    }`} />
                            </button>

                            {/* Dropdown Menu */}
                            <AnimatePresence>
                                {activeDropdown === item.label && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.2 }}
                                        className="absolute top-full left-0 pt-2 w-56 z-[100]"
                                    >
                                        <div className="bg-gray-900/95 backdrop-blur-xl rounded-lg shadow-xl border border-gray-800 py-1">
                                            {item.children.map((child) => (
                                                <Link
                                                    key={child.label}
                                                    href={child.href}
                                                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800/50 hover:text-white transition-all"
                                                >
                                                    <child.icon className="w-4 h-4" />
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
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <Link
                            href={item.href}
                            className={`
                flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all
                ${isActive(item.href)
                                    ? 'bg-violet-900/50 text-violet-300 border border-violet-500/30'
                                    : 'text-gray-300 hover:bg-gray-800/50 hover:text-white'
                                }
              `}
                        >
                            <item.icon className="w-4 h-4" />
                            <span>{item.label}</span>
                            {item.badge && (
                                <span className={`ml-1 px-1.5 py-0.5 text-xs font-semibold rounded ${item.badge === 'Live'
                                    ? 'bg-green-500/20 text-green-400'
                                    : item.badge === 'Pro'
                                        ? 'bg-gradient-to-r from-violet-500/20 to-purple-500/20 text-violet-300 border border-violet-500/30'
                                        : 'bg-gray-700 text-gray-300'
                                    }`}>
                                    {item.badge}
                                </span>
                            )}
                        </Link>
                    )}
                </div>
            ))}
        </div>
    )
}
