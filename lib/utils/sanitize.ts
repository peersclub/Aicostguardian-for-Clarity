/**
 * Input Sanitization Utilities
 * 
 * Prevents XSS, injection attacks, and other security vulnerabilities.
 * 
 * Usage:
 *   import { sanitize, sanitizeHtml, validateInput } from '@/lib/utils/sanitize'
 *   
 *   const safeContent = sanitize.text(userInput)
 *   const safeHtml = sanitize.html(markdownOutput)
 */

import { logger } from '@/lib/logger'

/**
 * Remove HTML tags and entities
 */
function stripHtml(input: string): string {
    return input
        .replace(/<[^>]*>/g, '')  // Remove HTML tags
        .replace(/&[^;]+;/g, '')   // Remove HTML entities
}

/**
 * Escape HTML special characters
 */
function escapeHtml(input: string): string {
    const htmlEntities: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
        '/': '&#x2F;',
        '`': '&#x60;',
        '=': '&#x3D;',
    }

    return input.replace(/[&<>"'`=\/]/g, char => htmlEntities[char] || char)
}

/**
 * Remove potentially dangerous patterns
 */
function removeDangerousPatterns(input: string): string {
    return input
        // Remove javascript: URLs
        .replace(/javascript:/gi, '')
        // Remove data: URLs (can contain scripts)
        .replace(/data:/gi, '')
        // Remove vbscript: URLs
        .replace(/vbscript:/gi, '')
        // Remove on* event handlers
        .replace(/\bon\w+\s*=/gi, '')
        // Remove expression() CSS
        .replace(/expression\s*\(/gi, '')
        // Remove url() with javascript
        .replace(/url\s*\(\s*["']?\s*javascript:/gi, 'url(')
}

/**
 * Sanitize for SQL (though Prisma handles this)
 */
function sanitizeSql(input: string): string {
    return input
        .replace(/['";\\]/g, '')  // Remove quotes and escapes
        .replace(/--/g, '')        // Remove SQL comments
        .replace(/\/\*/g, '')      // Remove block comments
}

/**
 * Sanitize filename
 */
function sanitizeFilename(input: string): string {
    return input
        .replace(/[^a-zA-Z0-9._-]/g, '_')  // Only allow safe chars
        .replace(/\.{2,}/g, '.')            // No path traversal
        .slice(0, 255)                       // Limit length
}

/**
 * Sanitize URL
 */
function sanitizeUrl(input: string): string | null {
    try {
        const url = new URL(input)

        // Only allow http and https
        if (!['http:', 'https:'].includes(url.protocol)) {
            logger.warn('Blocked unsafe URL protocol', { protocol: url.protocol })
            return null
        }

        return url.toString()
    } catch {
        return null
    }
}

/**
 * Sanitize JSON to prevent prototype pollution
 */
function sanitizeJson(input: any): any {
    if (typeof input !== 'object' || input === null) {
        return input
    }

    const dangerous = ['__proto__', 'constructor', 'prototype']

    if (Array.isArray(input)) {
        return input.map(sanitizeJson)
    }

    const result: Record<string, any> = {}
    for (const [key, value] of Object.entries(input)) {
        if (!dangerous.includes(key)) {
            result[key] = sanitizeJson(value)
        }
    }

    return result
}

/**
 * Truncate string to max length
 */
function truncate(input: string, maxLength: number): string {
    if (input.length <= maxLength) return input
    return input.slice(0, maxLength)
}

/**
 * Main sanitization object
 */
export const sanitize = {
    /** Sanitize plain text (escape HTML) */
    text: (input: string): string => {
        if (typeof input !== 'string') return ''
        return escapeHtml(removeDangerousPatterns(input))
    },

    /** Strip all HTML (for plain text display) */
    stripHtml: (input: string): string => {
        if (typeof input !== 'string') return ''
        return stripHtml(removeDangerousPatterns(input))
    },

    /** Sanitize for HTML output (keeps structure) */
    html: (input: string): string => {
        if (typeof input !== 'string') return ''
        return removeDangerousPatterns(input)
    },

    /** Sanitize filename */
    filename: sanitizeFilename,

    /** Sanitize URL */
    url: sanitizeUrl,

    /** Sanitize JSON object */
    json: sanitizeJson,

    /** Sanitize SQL (extra safety layer) */
    sql: sanitizeSql,

    /** Truncate to length */
    truncate,

    /** Escape HTML characters */
    escapeHtml,
}

/**
 * Validate and sanitize user input
 */
export function validateAndSanitize<T extends Record<string, any>>(
    input: T,
    rules: {
        [K in keyof T]?: {
            type: 'string' | 'number' | 'boolean' | 'email' | 'url'
            required?: boolean
            maxLength?: number
            sanitize?: boolean
        }
    }
): { valid: boolean; data: Partial<T>; errors: string[] } {
    const errors: string[] = []
    const data: Partial<T> = {}

    for (const [key, rule] of Object.entries(rules)) {
        const value = input[key]

        // Check required
        if (rule?.required && (value === undefined || value === null || value === '')) {
            errors.push(`${key} is required`)
            continue
        }

        if (value === undefined || value === null) continue

        // Type validation
        switch (rule?.type) {
            case 'string':
                if (typeof value !== 'string') {
                    errors.push(`${key} must be a string`)
                } else {
                    let sanitized = rule.sanitize !== false ? sanitize.text(value) : value
                    if (rule.maxLength) sanitized = truncate(sanitized, rule.maxLength)
                    data[key as keyof T] = sanitized as any
                }
                break

            case 'number':
                const num = Number(value)
                if (isNaN(num)) {
                    errors.push(`${key} must be a number`)
                } else {
                    data[key as keyof T] = num as any
                }
                break

            case 'boolean':
                data[key as keyof T] = Boolean(value) as any
                break

            case 'email':
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
                if (typeof value !== 'string' || !emailRegex.test(value)) {
                    errors.push(`${key} must be a valid email`)
                } else {
                    data[key as keyof T] = value.toLowerCase() as any
                }
                break

            case 'url':
                const sanitizedUrl = sanitizeUrl(value)
                if (!sanitizedUrl) {
                    errors.push(`${key} must be a valid URL`)
                } else {
                    data[key as keyof T] = sanitizedUrl as any
                }
                break
        }
    }

    return {
        valid: errors.length === 0,
        data,
        errors,
    }
}

export { escapeHtml, stripHtml, sanitizeFilename, sanitizeUrl, sanitizeJson }
