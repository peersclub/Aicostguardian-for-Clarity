'use client'

import { useState, useEffect } from 'react'

/**
 * Custom hook to track media query matches
 * @param query - CSS media query string (e.g., "(max-width: 768px)")
 * @returns boolean indicating if the query matches
 */
export function useMediaQuery(query: string): boolean {
    const [matches, setMatches] = useState(false)

    useEffect(() => {
        // Check if window is available (SSR safety)
        if (typeof window === 'undefined') return

        const media = window.matchMedia(query)

        // Set initial value
        setMatches(media.matches)

        // Create listener
        const listener = (event: MediaQueryListEvent) => {
            setMatches(event.matches)
        }

        // Modern browsers
        media.addEventListener('change', listener)

        // Cleanup
        return () => {
            media.removeEventListener('change', listener)
        }
    }, [query])

    return matches
}

/**
 * Preset breakpoint hooks for common responsive scenarios
 */
export function useIsMobile(): boolean {
    return useMediaQuery('(max-width: 639px)')
}

export function useIsTablet(): boolean {
    return useMediaQuery('(min-width: 640px) and (max-width: 1023px)')
}

export function useIsDesktop(): boolean {
    return useMediaQuery('(min-width: 1024px)')
}

export function useIsMobileOrTablet(): boolean {
    return useMediaQuery('(max-width: 1023px)')
}
