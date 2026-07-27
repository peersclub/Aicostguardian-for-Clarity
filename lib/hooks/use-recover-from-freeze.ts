import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/**
 * Hook to recover from UI freezes caused by Radix UI's pointer-events locking.
 * This happens when a Dialog/Sheet is unmounted before it can clean up its body lock.
 */
export function useRecoverFromFreeze() {
    const pathname = usePathname()

    useEffect(() => {
        // Function to check and unlock body
        const checkAndUnlock = () => {
            // 1. Check if body is locked
            const bodyStyle = window.getComputedStyle(document.body)
            const isPointerLocked = bodyStyle.pointerEvents === 'none'
            const isScrollLocked = document.body.hasAttribute('data-scroll-locked') || bodyStyle.overflow === 'hidden'

            if (!isPointerLocked && !isScrollLocked) return

            // 2. Check if any Radix modal is actually open
            // Radix usually puts a [data-state="open"] on the content, or role="dialog"
            const hasOpenModal = document.querySelector('[role="dialog"], [role="alertdialog"], [data-state="open"]')

            // If we are locked BUT no modal is found... it's a bug! Unlock it.
            if (!hasOpenModal) {
                console.warn('❄️ Detected stuck UI lock (frozen state). Forcefully unlocking...')

                // Force reset pointer events
                document.body.style.pointerEvents = ''
                document.body.style.removeProperty('pointer-events')

                // Force reset scroll lock
                document.body.removeAttribute('data-scroll-locked')
                document.body.style.overflow = ''
                document.body.style.removeProperty('overflow')

                // Remove Radix Scroll Lock style tag if it exists (dumb way to fix styles)
                // Radix injects a style tag to handle scroll locking, sometimes it persists
            }
        }

        // Run heavily:
        // 1. Immediately
        checkAndUnlock()

        // 2. On mount/navigation (via useEffect dep)
        const timeout = setTimeout(checkAndUnlock, 100)

        // 3. Polling for extra safety (every 1s) - lightweight check
        const interval = setInterval(checkAndUnlock, 1000)

        return () => {
            clearTimeout(timeout)
            clearInterval(interval)
        }
    }, [pathname]) // Re-run on route change
}
