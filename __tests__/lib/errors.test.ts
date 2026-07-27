import {
    ApiError,
    ValidationError,
    AuthenticationError,
    AuthorizationError,
    NotFoundError,
    RateLimitError,
    ConflictError,
    ServiceUnavailableError,
} from '@/lib/errors'

describe('Error Classes', () => {
    describe('ApiError', () => {
        it('should create API error with default status code', () => {
            const error = new ApiError('Test error')

            expect(error.message).toBe('Test error')
            expect(error.statusCode).toBe(500)
            expect(error.name).toBe('ApiError')
        })

        it('should create API error with custom status code', () => {
            const error = new ApiError('Custom error', 418, 'TEAPOT')

            expect(error.message).toBe('Custom error')
            expect(error.statusCode).toBe(418)
            expect(error.code).toBe('TEAPOT')
        })

        it('should include details in error', () => {
            const details = { field: 'email', reason: 'invalid format' }
            const error = new ApiError('Error with details', 400, 'BAD_REQUEST', details)

            expect(error.details).toEqual(details)
        })
    })

    describe('ValidationError', () => {
        it('should create validation error with correct properties', () => {
            const error = new ValidationError('Invalid input')

            expect(error.message).toBe('Invalid input')
            expect(error.statusCode).toBe(400)
            expect(error.code).toBe('VALIDATION_ERROR')
        })

        it('should accept validation details', () => {
            const details = [{ field: 'email', message: 'Invalid email' }]
            const error = new ValidationError('Validation failed', details)

            expect(error.details).toEqual(details)
        })
    })

    describe('AuthenticationError', () => {
        it('should create authentication error with default message', () => {
            const error = new AuthenticationError()

            expect(error.message).toBe('Unauthorized')
            expect(error.statusCode).toBe(401)
            expect(error.code).toBe('AUTH_ERROR')
        })

        it('should create authentication error with custom message', () => {
            const error = new AuthenticationError('Invalid token')

            expect(error.message).toBe('Invalid token')
            expect(error.statusCode).toBe(401)
        })
    })

    describe('AuthorizationError', () => {
        it('should create authorization error with default message', () => {
            const error = new AuthorizationError()

            expect(error.message).toBe('Forbidden')
            expect(error.statusCode).toBe(403)
            expect(error.code).toBe('AUTHZ_ERROR')
        })

        it('should create authorization error with custom message', () => {
            const error = new AuthorizationError('Insufficient permissions')

            expect(error.message).toBe('Insufficient permissions')
        })
    })

    describe('NotFoundError', () => {
        it('should create not found error with resource name', () => {
            const error = new NotFoundError('User')

            expect(error.message).toBe('User not found')
            expect(error.statusCode).toBe(404)
            expect(error.code).toBe('NOT_FOUND')
        })
    })

    describe('RateLimitError', () => {
        it('should create rate limit error with retry info', () => {
            const retryAfter = 60
            const error = new RateLimitError(retryAfter)

            expect(error.message).toBe('Rate limit exceeded')
            expect(error.statusCode).toBe(429)
            expect(error.code).toBe('RATE_LIMIT')
            expect(error.details).toEqual({ retryAfter })
        })
    })

    describe('ConflictError', () => {
        it('should create conflict error', () => {
            const error = new ConflictError('Resource already exists')

            expect(error.message).toBe('Resource already exists')
            expect(error.statusCode).toBe(409)
            expect(error.code).toBe('CONFLICT')
        })
    })

    describe('ServiceUnavailableError', () => {
        it('should create service unavailable error with default message', () => {
            const error = new ServiceUnavailableError()

            expect(error.message).toBe('Service temporarily unavailable')
            expect(error.statusCode).toBe(503)
            expect(error.code).toBe('SERVICE_UNAVAILABLE')
        })

        it('should create service unavailable error with custom message', () => {
            const error = new ServiceUnavailableError('Database is down')

            expect(error.message).toBe('Database is down')
            expect(error.statusCode).toBe(503)
        })
    })

    describe('Error inheritance', () => {
        it('should be instance of Error', () => {
            const error = new ApiError('Test')

            expect(error).toBeInstanceOf(Error)
            expect(error).toBeInstanceOf(ApiError)
        })

        it('should have proper error stack', () => {
            const error = new ValidationError('Test validation')

            expect(error.stack).toBeDefined()
            // Stack shows base class name (ApiError) in JavaScript
            expect(error.stack).toContain('ApiError')
        })
    })
})
