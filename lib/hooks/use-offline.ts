/**
 * Offline Status Hook
 * 
 * Detects when the user loses internet connection.
 * 
 * Usage:
 *   const isOffline = useOffline()
 *   if (isOffline) return <OfflineBanner />
 */

import { useState, useEffect } from 'react'

export function useOffline(): boolean {
    const [isOffline, setIsOffline] = useState(false)

    useEffect(() => {
        // Initial check
        if (typeof navigator !== 'undefined') {
            setIsOffline(!navigator.onLine)
        }

        const handleOnline = () => setIsOffline(false)
        const handleOffline = () => setIsOffline(true)

        window.addEventListener('online', handleOnline)
        window.addEventListener('offline', handleOffline)

        return () => {
            window.removeEventListener('online', handleOnline)
            window.removeEventListener('offline', handleOffline)
        }
    }, [])

    return isOffline
}
