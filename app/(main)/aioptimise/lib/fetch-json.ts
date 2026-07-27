/**
 * Type-safe JSON fetcher with AbortSignal support for TanStack Query
 *
 * Features:
 * - Automatic JSON parsing and validation
 * - Proper error handling with status codes
 * - AbortController support for request cancellation
 * - TypeScript generics for response typing
 */

export class FetchError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: any
  ) {
    super(message)
    this.name = 'FetchError'
  }
}

interface FetchJSONOptions extends Omit<RequestInit, 'body'> {
  body?: any
}

/**
 * Fetch JSON data with type safety and error handling
 *
 * @example
 * ```ts
 * const data = await fetchJSON<Thread[]>('/api/aioptimise/threads', { signal })
 * ```
 */
export async function fetchJSON<T = any>(
  url: string,
  options?: FetchJSONOptions
): Promise<T> {
  const { body, headers, ...restOptions } = options || {}

  // Build request init
  const init: RequestInit = {
    ...restOptions,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  }

  // Add body if present
  if (body !== undefined) {
    init.body = JSON.stringify(body)
  }

  let response: Response

  try {
    response = await fetch(url, init)
  } catch (error: any) {
    // Network error or request was aborted
    if (error.name === 'AbortError') {
      throw error // Let TanStack Query handle abort errors
    }
    throw new FetchError(
      error.message || 'Network request failed',
      0,
      error
    )
  }

  // Parse response
  let data: any
  const contentType = response.headers.get('content-type')
  const isJSON = contentType?.includes('application/json')

  try {
    if (isJSON) {
      data = await response.json()
    } else {
      data = await response.text()
    }
  } catch (error: any) {
    // Failed to parse response
    throw new FetchError(
      `Failed to parse response: ${error.message}`,
      response.status,
      null
    )
  }

  // Handle HTTP errors
  if (!response.ok) {
    const message = data?.message || data?.error || `HTTP ${response.status}: ${response.statusText}`
    throw new FetchError(
      message,
      response.status,
      data
    )
  }

  return data as T
}

/**
 * Helper to build query params
 */
export function buildQueryString(params: Record<string, any>): string {
  const searchParams = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value))
    }
  })

  const queryString = searchParams.toString()
  return queryString ? `?${queryString}` : ''
}
