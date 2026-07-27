'use client'

import { useState, useEffect, createContext, useContext, ReactNode } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'

interface PageVisibilityContextType {
    disabledRoutes: string[]
    loading: boolean
    isRouteDisabled: (route: string) => boolean
    refreshDisabledRoutes: () => Promise<void>
}

const PageVisibilityContext = createContext<PageVisibilityContextType>({
    disabledRoutes: [],
    loading: true,
    isRouteDisabled: () => false,
    refreshDisabledRoutes: async () => { }
})

export function PageVisibilityProvider({ children }: { children: ReactNode }) {
    const [disabledRoutes, setDisabledRoutes] = useState<string[]>([])
    const [loading, setLoading] = useState(true)
    const router = useRouter()
    const pathname = usePathname()
    const { data: session } = useSession()

    const fetchDisabledRoutes = async () => {
        try {
            const res = await fetch('/api/page-visibility/disabled')
            if (res.ok) {
                const data = await res.json()
                setDisabledRoutes(data.disabledRoutes || [])
            }
        } catch (error) {
            console.error('Failed to fetch disabled routes:', error)
        } finally {
            setLoading(false)
        }
    }

    const isRouteDisabled = (route: string): boolean => {
        // Check exact match first
        if (disabledRoutes.includes(route)) return true

        // Check if any disabled route is a parent of this route
        for (const disabled of disabledRoutes) {
            if (route.startsWith(disabled + '/') || route === disabled) {
                return true
            }
        }

        return false
    }

    // Redirect if current page is disabled
    // Super admins (victor@aicostguardian.com) bypass this check
    useEffect(() => {
        const isSuperAdmin = session?.user?.email === 'victor@aicostguardian.com' ||
            session?.user?.email === 'sureshthejosephite@gmail.com' ||
            (session?.user as any)?.isSuperAdmin

        if (!loading && isRouteDisabled(pathname) && pathname !== '/unavailable' && !pathname.startsWith('/super-admin') && !isSuperAdmin) {
            router.push('/unavailable')
        }
    }, [pathname, disabledRoutes, loading, session])

    useEffect(() => {
        fetchDisabledRoutes()
    }, [])

    return (
        <PageVisibilityContext.Provider value={{
            disabledRoutes,
            loading,
            isRouteDisabled,
            refreshDisabledRoutes: fetchDisabledRoutes
        }}>
            {children}
        </PageVisibilityContext.Provider>
    )
}

export function usePageVisibility() {
    return useContext(PageVisibilityContext)
}
