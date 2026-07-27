import {
    encrypt,
    decrypt,
    hash,
    generateSecureToken,
    maskSensitiveData,
    encryptToken,
    decryptToken,
    secureCompare,
    generateShareLink,
    validateShareLink,
} from '@/lib/encryption'

describe('Encryption Library', () => {
    // Set a test encryption key
    beforeAll(() => {
        process.env.ENCRYPTION_KEY =
            'a'.repeat(64) // 64 hex characters = 32 bytes
    })

    describe('encrypt and decrypt', () => {
        it('should encrypt and decrypt text successfully', () => {
            const originalText = 'Hello, World!'
            const encrypted = encrypt(originalText)
            const decrypted = decrypt(encrypted)

            expect(decrypted).toBe(originalText)
        })

        it('should produce different encrypted values for same text', () => {
            const text = 'test data'
            const encrypted1 = encrypt(text)
            const encrypted2 = encrypt(text)

            // Should be different due to random IV
            expect(encrypted1).not.toBe(encrypted2)

            // Both should decrypt to original
            expect(decrypt(encrypted1)).toBe(text)
            expect(decrypt(encrypted2)).toBe(text)
        })

        it('should throw error when encrypting empty string', () => {
            expect(() => encrypt('')).toThrow('Failed to encrypt data')
        })

        it('should throw error when decrypting empty string', () => {
            expect(() => decrypt('')).toThrow('Failed to decrypt data')
        })

        it('should throw error when decrypting invalid format', () => {
            expect(() => decrypt('invalid:format')).toThrow(
                'Failed to decrypt data'
            )
        })
    })

    describe('hash', () => {
        it('should generate consistent hash for same input', () => {
            const data = 'test@example.com'
            const hash1 = hash(data)
            const hash2 = hash(data)

            expect(hash1).toBe(hash2)
        })

        it('should generate different hashes for different inputs', () => {
            const hash1 = hash('test1')
            const hash2 = hash('test2')

            expect(hash1).not.toBe(hash2)
        })

        it('should generate 64 character hex string', () => {
            const result = hash('test')
            expect(result).toMatch(/^[0-9a-f]{64}$/)
        })
    })

    describe('generateSecureToken', () => {
        it('should generate token of default length', () => {
            const token = generateSecureToken()
            expect(token).toHaveLength(64) // 32 bytes = 64 hex chars
        })

        it('should generate token of custom length', () => {
            const token = generateSecureToken(16)
            expect(token).toHaveLength(32) // 16 bytes = 32 hex chars
        })

        it('should generate different tokens', () => {
            const token1 = generateSecureToken()
            const token2 = generateSecureToken()

            expect(token1).not.toBe(token2)
        })
    })

    describe('maskSensitiveData', () => {
        it('should mask API key with default visible chars', () => {
            const apiKey = 'sk-1234567890abcdefghijklmnop'
            const masked = maskSensitiveData(apiKey)

            expect(masked).toMatch(/^sk-1.*mnop$/)
            expect(masked).toContain('*')
        })

        it('should mask with custom visible chars', () => {
            const data = 'abcdefghijklmnop'
            const masked = maskSensitiveData(data, 2)

            expect(masked.startsWith('ab')).toBe(true)
            expect(masked.endsWith('op')).toBe(true)
            expect(masked).toContain('*')
        })

        it('should fully mask short strings', () => {
            const short = 'abc'
            const masked = maskSensitiveData(short)

            expect(masked).toBe('***')
        })
    })

    describe('encryptToken and decryptToken', () => {
        it('should encrypt and decrypt token with expiry', () => {
            const token = 'test-token-123'
            const expiresAt = new Date(Date.now() + 3600000) // 1 hour from now

            const encrypted = encryptToken(token, expiresAt)
            const decrypted = decryptToken(encrypted)

            expect(decrypted).not.toBeNull()
            expect(decrypted?.token).toBe(token)
            expect(decrypted?.expiresAt.getTime()).toBeCloseTo(
                expiresAt.getTime(),
                -2
            )
        })

        it('should return null for expired token', () => {
            const token = 'expired-token'
            const expiresAt = new Date(Date.now() - 3600000) // 1 hour ago

            const encrypted = encryptToken(token, expiresAt)
            const decrypted = decryptToken(encrypted)

            expect(decrypted).toBeNull()
        })

        it('should return null for invalid encrypted token', () => {
            const result = decryptToken('invalid-token')
            expect(result).toBeNull()
        })
    })

    describe('secureCompare', () => {
        it('should return true for matching strings', () => {
            const str1 = 'secure-password-123'
            const str2 = 'secure-password-123'

            expect(secureCompare(str1, str2)).toBe(true)
        })

        it('should return false for different strings', () => {
            const str1 = 'password1'
            const str2 = 'password2'

            expect(secureCompare(str1, str2)).toBe(false)
        })

        it('should return false for strings of different lengths', () => {
            const str1 = 'short'
            const str2 = 'much longer string'

            expect(secureCompare(str1, str2)).toBe(false)
        })
    })

    describe('generateShareLink and validateShareLink', () => {
        it('should generate and validate share link', () => {
            const resourceId = 'resource-123'
            const shareLink = generateShareLink(resourceId, 24)

            const validation = validateShareLink(shareLink)

            expect(validation.valid).toBe(true)
            expect(validation.resourceId).toBe(resourceId)
        })

        it('should invalidate expired share link', () => {
            const resourceId = 'resource-456'
            // Generate a link that expires immediately
            const shareLink = generateShareLink(resourceId, -1) // Negative hours = expired

            const validation = validateShareLink(shareLink)

            expect(validation.valid).toBe(false)
            expect(validation.resourceId).toBeUndefined()
        })

        it('should invalidate malformed share link', () => {
            const validation = validateShareLink('invalid-share-link')

            expect(validation.valid).toBe(false)
            expect(validation.resourceId).toBeUndefined()
        })
    })
})
