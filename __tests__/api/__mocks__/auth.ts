// Mock Authentication utilities for API Route Tests
/// <reference types="jest" />

import { Session } from 'next-auth'

export const mockSession: Session = {
    user: {
        id: 'test-user-1',
        email: 'test@example.com',
        name: 'Test User',
        image: null,
        company: 'Test Company',
        isEnterpriseUser: false,
    },
    expires: '2025-12-31T00:00:00.000Z',
}

export const mockAdminSession: Session = {
    user: {
        id: 'admin-user-1',
        email: 'admin@aicostguardian.com',
        name: 'Admin User',
        image: null,
        company: 'AI Cost Guardian',
        isEnterpriseUser: true,
    },
    expires: '2025-12-31T00:00:00.000Z',
}

export const mockUnauthedSession = null

// Mock getServerSession
export const mockGetServerSession = jest.fn()

// Mock withAuth middleware
export const mockWithAuth = jest.fn()

// Helper to set up authenticated request
export const setupAuthenticatedRequest = (session: Session | null = mockSession) => {
    mockGetServerSession.mockResolvedValue(session)
    mockWithAuth.mockImplementation((handler: any) => {
        return async (request: any, context?: any) => {
            if (!session) {
                return new Response(JSON.stringify({ error: 'Unauthorized' }), {
                    status: 401,
                    headers: { 'Content-Type': 'application/json' },
                })
            }
            return handler(request, session, context)
        }
    })
}

// Helper to set up unauthenticated request
export const setupUnauthenticatedRequest = () => {
    setupAuthenticatedRequest(null)
}

// Reset all auth mocks
export const resetAuthMocks = () => {
    mockGetServerSession.mockReset()
    mockWithAuth.mockReset()
}
