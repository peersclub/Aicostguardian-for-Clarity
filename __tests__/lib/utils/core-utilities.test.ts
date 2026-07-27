/**
 * Unit Tests for Core Business Logic
 * 
 * Tests for critical utilities that should never break.
 */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals'

// Import utilities to test
import { withTimeout, TimeoutError, DEFAULT_TIMEOUTS } from '@/lib/utils/timeout'
import { sanitize, validateAndSanitize } from '@/lib/utils/sanitize'
import { withRetry, RetryError } from '@/lib/utils/retry'

describe('Timeout Utility', () => {
    it('should resolve when operation completes in time', async () => {
        const result = await withTimeout(
            async () => {
                await new Promise(r => setTimeout(r, 50))
                return 'success'
            },
            1000,
            'test operation'
        )

        expect(result).toBe('success')
    })

    it('should throw TimeoutError when operation exceeds timeout', async () => {
        await expect(
            withTimeout(
                async () => {
                    await new Promise(r => setTimeout(r, 500))
                    return 'never'
                },
                100,
                'slow operation'
            )
        ).rejects.toThrow(TimeoutError)
    })

    it('should preserve original error when operation fails', async () => {
        const originalError = new Error('Original error')

        await expect(
            withTimeout(
                async () => {
                    throw originalError
                },
                1000,
                'failing operation'
            )
        ).rejects.toThrow('Original error')
    })
})

describe('Sanitization Utility', () => {
    describe('text sanitization', () => {
        it('should escape HTML characters', () => {
            const input = '<script>alert("xss")</script>'
            const result = sanitize.text(input)

            expect(result).not.toContain('<script>')
            expect(result).toContain('&lt;')
            expect(result).toContain('&gt;')
        })

        it('should remove javascript: URLs', () => {
            const input = 'Click javascript:alert(1)'
            const result = sanitize.text(input)

            expect(result).not.toContain('javascript:')
        })

        it('should remove event handlers', () => {
            const input = 'onclick=alert(1)'
            const result = sanitize.text(input)

            expect(result).not.toMatch(/onclick\s*=/i)
        })
    })

    describe('filename sanitization', () => {
        it('should remove dangerous characters', () => {
            const input = '../../../etc/passwd'
            const result = sanitize.filename(input)

            expect(result).not.toContain('..')
            expect(result).not.toContain('/')
        })

        it('should limit filename length', () => {
            const input = 'a'.repeat(500)
            const result = sanitize.filename(input)

            expect(result.length).toBeLessThanOrEqual(255)
        })
    })

    describe('URL sanitization', () => {
        it('should allow https URLs', () => {
            const input = 'https://example.com/path?query=value'
            const result = sanitize.url(input)

            expect(result).toBe(input)
        })

        it('should block javascript: URLs', () => {
            const input = 'javascript:alert(1)'
            const result = sanitize.url(input)

            expect(result).toBeNull()
        })

        it('should block data: URLs', () => {
            const input = 'data:text/html,<script>alert(1)</script>'
            const result = sanitize.url(input)

            expect(result).toBeNull()
        })
    })

    describe('JSON sanitization', () => {
        it('should remove __proto__ pollution', () => {
            const input = { __proto__: { admin: true }, name: 'test' }
            const result = sanitize.json(input)

            expect(Object.prototype.hasOwnProperty.call(result, '__proto__')).toBe(false)
            expect(result.name).toBe('test')
        })

        it('should handle nested objects', () => {
            const input = {
                user: {
                    constructor: 'hack',
                    name: 'valid'
                }
            }
            const result = sanitize.json(input)

            expect(Object.prototype.hasOwnProperty.call(result.user, 'constructor')).toBe(false)
            expect(result.user.name).toBe('valid')
        })
    })
})

describe('Retry Utility', () => {
    it('should succeed on first try when no error', async () => {
        let attempts = 0

        const result = await withRetry(
            async () => {
                attempts++
                return 'success'
            },
            { maxRetries: 3 }
        )

        expect(result).toBe('success')
        expect(attempts).toBe(1)
    })

    it('should retry on transient errors', async () => {
        let attempts = 0

        const result = await withRetry(
            async () => {
                attempts++
                if (attempts < 3) {
                    const error = new Error('Rate limited')
                        ; (error as any).status = 429
                    throw error
                }
                return 'success'
            },
            { maxRetries: 5, baseDelayMs: 10 }
        )

        expect(result).toBe('success')
        expect(attempts).toBe(3)
    })

    it('should not retry on non-retriable errors', async () => {
        let attempts = 0

        await expect(
            withRetry(
                async () => {
                    attempts++
                    const error = new Error('Unauthorized')
                        ; (error as any).status = 401
                    throw error
                },
                { maxRetries: 3, baseDelayMs: 10 }
            )
        ).rejects.toThrow('Unauthorized')

        expect(attempts).toBe(1)
    })

    it('should fail after max retries', async () => {
        let attempts = 0

        await expect(
            withRetry(
                async () => {
                    attempts++
                    const error = new Error('Server error')
                        ; (error as any).status = 500
                    throw error
                },
                { maxRetries: 3, baseDelayMs: 10 }
            )
        ).rejects.toThrow('Server error')

        expect(attempts).toBe(4) // Initial + 3 retries
    })
})

describe('Input Validation', () => {
    it('should validate required fields', () => {
        const result = validateAndSanitize(
            { name: '' },
            { name: { type: 'string', required: true } }
        )

        expect(result.valid).toBe(false)
        expect(result.errors).toContain('name is required')
    })

    it('should validate email format', () => {
        const result = validateAndSanitize(
            { email: 'invalid-email' },
            { email: { type: 'email' } }
        )

        expect(result.valid).toBe(false)
        expect(result.errors[0]).toContain('valid email')
    })

    it('should sanitize and validate strings', () => {
        const result = validateAndSanitize(
            { name: '<script>alert(1)</script>John' },
            { name: { type: 'string', sanitize: true } }
        )

        expect(result.valid).toBe(true)
        expect(result.data.name).not.toContain('<script>')
    })

    it('should enforce maxLength', () => {
        const result = validateAndSanitize(
            { name: 'a'.repeat(100) },
            { name: { type: 'string', maxLength: 50 } }
        )

        expect(result.valid).toBe(true)
        expect(result.data.name!.length).toBe(50)
    })
})
