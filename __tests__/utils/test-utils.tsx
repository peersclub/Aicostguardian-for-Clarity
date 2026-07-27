import React from 'react'
import { render as rtlRender, RenderOptions } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { SessionProvider } from 'next-auth/react'
import { ApiKeysProvider } from '@/components/providers/ApiKeysProvider'
import type { ReactElement } from 'react'

// Set up a new QueryClient for each test
function createTestQueryClient() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
                gcTime: 0,
            },
        },
    })
}

interface AllProvidersProps {
    children: React.ReactNode
}

function AllProviders({ children }: AllProvidersProps) {
    const testQueryClient = createTestQueryClient()

    // Mock session for testing
    const mockSession = {
        expires: new Date(Date.now() + 2 * 86400).toISOString(),
        user: {
            id: 'test-user-1',
            email: 'test@example.com',
            name: 'Test User',
            image: null,
            company: 'Test Company',
            isEnterpriseUser: false,
        },
    }

    return (
        <SessionProvider session={mockSession as any}>
            <QueryClientProvider client={testQueryClient}>
                <ApiKeysProvider>
                    {children}
                </ApiKeysProvider>
            </QueryClientProvider>
        </SessionProvider>
    )
}

function customRender(
    ui: ReactElement,
    options?: Omit<RenderOptions, 'wrapper'>,
) {
    return rtlRender(ui, { wrapper: AllProviders, ...options })
}

// Re-export everything from React Testing Library
export * from '@testing-library/react'

// Override the render method
export { customRender as render }
