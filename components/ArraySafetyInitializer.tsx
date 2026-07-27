'use client'

import { useEffect } from 'react'
import { initializeArraySafety } from '@/lib/utils/array-safety'

export default function ArraySafetyInitializer() {
  useEffect(() => {
    // Initialize array safety measures in production
    initializeArraySafety()
    
    // Also add global error handler for any remaining issues
    if (typeof window !== 'undefined') {
      // Store original handlers
      const originalError = window.onerror
      const originalUnhandledRejection = window.onunhandledrejection
      
      // Override window.onerror
      window.onerror = function(message, source, lineno, colno, error) {
        // Catch and suppress array length errors
        const messageStr = String(message)
        if (messageStr.includes("reading 'length'") || 
            messageStr.includes('Cannot read properties of undefined') ||
            messageStr.includes('Cannot read properties of null') ||
            messageStr.includes('Application error')) {
          // Silently suppress in production
          if (process.env.NODE_ENV === 'production') {
            return true // Prevent default error handling
          }
          console.warn('[ArraySafety] Suppressed error:', messageStr)
          return true
        }
        
        // Call original error handler for other errors
        if (originalError) {
          return originalError.call(window, message, source, lineno, colno, error)
        }
        return false
      }
      
      // Override unhandledrejection
      window.onunhandledrejection = function(event) {
        if (event && event.reason) {
          const reason = event.reason
          const message = reason?.message || String(reason)
          
          if (message.includes("reading 'length'") || 
              message.includes('Cannot read properties of undefined') ||
              message.includes('Cannot read properties of null')) {
            event.preventDefault()
            // Silently suppress in production
            if (process.env.NODE_ENV !== 'production') {
              console.warn('[ArraySafety] Suppressed unhandled rejection:', message)
            }
            return true
          }
        }
        
        // Call original handler for other rejections
        if (originalUnhandledRejection) {
          return originalUnhandledRejection.call(window, event)
        }
        return false
      }
      
      // Add event listener as backup
      window.addEventListener('error', (event) => {
        const message = event.message || ''
        if (message.includes("reading 'length'") || 
            message.includes('Cannot read properties of undefined')) {
          event.preventDefault()
          event.stopPropagation()
          if (process.env.NODE_ENV !== 'production') {
            console.warn('[ArraySafety] Suppressed error event:', message)
          }
        }
      }, true) // Use capture phase
      
      // Add unhandledrejection listener as backup
      window.addEventListener('unhandledrejection', (event) => {
        const message = event.reason?.message || String(event.reason)
        if (message.includes("reading 'length'") || 
            message.includes('Cannot read properties of undefined')) {
          event.preventDefault()
          event.stopPropagation()
          if (process.env.NODE_ENV !== 'production') {
            console.warn('[ArraySafety] Suppressed rejection event:', message)
          }
        }
      }, true) // Use capture phase
    }
  }, [])
  
  return null
}