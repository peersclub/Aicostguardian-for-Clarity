import React from 'react'
import { render, screen, waitFor } from '../utils/test-utils'
import Navigation from '@/components/Navigation' // default export

// Note: framer-motion is mocked globally in jest.setup.js

// Mock next/navigation
jest.mock('next/navigation', () => ({
    usePathname: () => '/dashboard',
    useRouter: () => ({
        push: jest.fn(),
        replace: jest.fn(),
        back: jest.fn(),
    }),
}))

// Mock Logo component
jest.mock('@/components/ui/Logo', () => ({
    Logo: () => <div data-testid="logo">Logo</div>,
}))

// Mock EnhancedNotificationBell
jest.mock('@/components/notifications/EnhancedNotificationBell', () => ({
    EnhancedNotificationBell: () => <div data-testid="notification-bell">Notifications</div>,
}))

// Mock next-auth
jest.mock('next-auth/react', () => ({
    useSession: jest.fn(() => ({
        data: null,
        status: 'unauthenticated'
    })),
    signIn: jest.fn(),
    signOut: jest.fn(),
    SessionProvider: ({ children }: { children: React.ReactNode }) => children,
}))


const { useSession } = require('next-auth/react')

describe('Navigation', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    it('should render navigation for unauthenticated users', () => {
        (useSession as jest.Mock).mockReturnValue({
            data: null,
            status: 'unauthenticated'
        })

        render(<Navigation />)

        // Should render logo
        expect(screen.getByTestId('logo')).toBeInTheDocument()

        // Check for visitor navigation items
        expect(screen.getByText('Products')).toBeInTheDocument()
        expect(screen.getByText('Solutions')).toBeInTheDocument()
        expect(screen.getByText('Pricing')).toBeInTheDocument()
        expect(screen.getByText('Docs')).toBeInTheDocument()
    })

    it('should render navigation for authenticated users', () => {
        (useSession as jest.Mock).mockReturnValue({
            data: {
                user: {
                    id: 'test-user',
                    email: 'test@example.com',
                    name: 'Test User',
                },
            },
            status: 'authenticated'
        })

        render(<Navigation />)

        // Should render logo
        expect(screen.getByTestId('logo')).toBeInTheDocument()

        // Should render notification bell for authenticated users
        expect(screen.getByTestId('notification-bell')).toBeInTheDocument()

        // Check for authenticated navigation items
        expect(screen.getByText('Dashboard')).toBeInTheDocument()
        expect(screen.getByText('Tools')).toBeInTheDocument()
        expect(screen.getByText('Settings')).toBeInTheDocument()
    })

    it('should render logo and brand', () => {
        (useSession as jest.Mock).mockReturnValue({
            data: null,
            status: 'unauthenticated'
        })

        render(<Navigation />)

        expect(screen.getByTestId('logo')).toBeInTheDocument()
        expect(screen.getByText('AICostGuardian')).toBeInTheDocument()
    })
})
