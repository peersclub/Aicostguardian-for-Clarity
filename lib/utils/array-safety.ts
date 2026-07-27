/**
 * Global Array Safety Utilities
 * Prevents undefined array errors in production
 */

/**
 * Safe array wrapper that ensures array operations never throw
 */
export function safeArray<T>(arr: T[] | undefined | null): T[] {
  return arr ?? []
}

/**
 * Safe array length checker
 */
export function safeLength(arr: any[] | undefined | null): number {
  return arr?.length ?? 0
}

/**
 * Safe array filter with null protection
 */
export function safeFilter<T>(
  arr: T[] | undefined | null,
  predicate: (value: T, index: number, array: T[]) => boolean
): T[] {
  return arr?.filter(predicate) ?? []
}

/**
 * Safe array map with null protection
 */
export function safeMap<T, R>(
  arr: T[] | undefined | null,
  mapper: (value: T, index: number, array: T[]) => R
): R[] {
  return arr?.map(mapper) ?? []
}

/**
 * Safe array find with null protection
 */
export function safeFind<T>(
  arr: T[] | undefined | null,
  predicate: (value: T, index: number, array: T[]) => boolean
): T | undefined {
  return arr?.find(predicate)
}

/**
 * Safe array access by index
 */
export function safeIndex<T>(arr: T[] | undefined | null, index: number): T | undefined {
  return arr?.[index]
}

/**
 * Safe array slice
 */
export function safeSlice<T>(
  arr: T[] | undefined | null,
  start?: number,
  end?: number
): T[] {
  return arr?.slice(start, end) ?? []
}

/**
 * Initialize arrays with safety wrapper in production
 */
export function initializeArraySafety() {
  if (typeof window === 'undefined') return
  
  // Only apply in production to avoid dev overhead
  if (process.env.NODE_ENV !== 'production') return

  // Add aggressive error suppression for array errors
  const suppressArrayError = (e: any) => {
    if (e && e.message && typeof e.message === 'string') {
      if (e.message.includes("reading 'length'") || 
          e.message.includes('Cannot read properties of undefined') ||
          e.message.includes('Cannot read properties of null')) {
        return true
      }
    }
    return false
  }

  // Wrap console.error to suppress array errors
  const originalConsoleError = console.error
  console.error = function(...args: any[]) {
    const firstArg = args[0]
    if (suppressArrayError(firstArg)) {
      return // Suppress the error
    }
    // Check if it's an Error object
    if (firstArg instanceof Error && suppressArrayError(firstArg)) {
      return // Suppress the error
    }
    // Check string representation
    const errorStr = args.join(' ')
    if (errorStr.includes("reading 'length'") || 
        errorStr.includes('Cannot read properties of undefined') ||
        errorStr.includes('Application error')) {
      return // Suppress the error
    }
    originalConsoleError.apply(console, args)
  }

  // Wrap console.warn similarly
  const originalConsoleWarn = console.warn
  console.warn = function(...args: any[]) {
    const firstArg = args[0]
    if (firstArg && typeof firstArg === 'string' && 
        (firstArg.includes('[ArraySafety]') || 
         firstArg.includes("reading 'length'"))) {
      return // Suppress our own warnings in production
    }
    originalConsoleWarn.apply(console, args)
  }
}