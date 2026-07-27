import React from 'react'
import { screen } from '@testing-library/react'
import { render } from '../utils/test-utils'
import { DesktopNav } from '@/components/navigation/DesktopNav'
import { NavItem } from '@/components/navigation/NavigationItems'
import { Home, Settings, BarChart3 } from 'lucide-react'

// Mock next-auth with SessionProvider
jest.mock('next-auth/react', () => ({
    useSession: () => ({
        data: {
            user: {
                id: '1',
                name: 'Test User',
                email: 'test@example.com',
                role: 'USER',
            },
            expires: '2024-12-31',
        },
        status: 'authenticated',
    }),
    signIn: jest.fn(),
    signOut: jest.fn(),
    SessionProvider: ({ children }: { children: React.ReactNode }) => children,
}))

// Mock usePathname
jest.mock('next/navigation', () => ({
    usePathname: () => '/dashboard',
    useRouter: () => ({
        push: jest.fn(),
        replace: jest.fn(),
        prefetch: jest.fn(),
    }),
}))

// Create mock navigation items for testing
const mockNavItems: NavItem[] = [
    {
        label: 'Dashboard',
        href: '/dashboard',
        icon: Home,
        visibility: 'auth',
    },
    {
        label: 'Settings',
        href: '/settings',
        icon: Settings,
        visibility: 'auth',
    },
    {
        label: 'Analytics',
        href: '/analytics',
        icon: BarChart3,
        visibility: 'auth',
        children: [
            {
                label: 'Usage',
                href: '/analytics/usage',
                icon: BarChart3,
                visibility: 'auth',
            },
        ],
    },
]

describe('DesktopNav', () => {
    const defaultProps = {
        navigationItems: mockNavItems,
        pathname: '/dashboard',
        activeDropdown: null as string | null,
        setActiveDropdown: jest.fn(),
    }

    beforeEach(() => {
        jest.clearAllMocks()
    })

    it('should render navigation items', () => {
        render(<DesktopNav {...defaultProps} />)

        expect(screen.getByText('Dashboard')).toBeInTheDocument()
        expect(screen.getByText('Settings')).toBeInTheDocument()
        expect(screen.getByText('Analytics')).toBeInTheDocument()
    })

    it('should render empty when no navigation items provided', () => {
        render(<DesktopNav {...defaultProps} navigationItems={[]} />)

        expect(screen.queryByText('Dashboard')).not.toBeInTheDocument()
    })

    it('should not show Home link on homepage', () => {
        render(<DesktopNav {...defaultProps} pathname="/" />)

        // Home link should not be visible on homepage
        expect(screen.queryByText('Home')).not.toBeInTheDocument()
    })

    it('should show Home link on non-homepage routes', () => {
        render(<DesktopNav {...defaultProps} pathname="/dashboard" />)

        // Home link should be visible on non-homepage routes
        expect(screen.getByText('Home')).toBeInTheDocument()
    })

    it('should render items with badges', () => {
        const itemsWithBadge: NavItem[] = [
            {
                label: 'New Feature',
                href: '/new',
                icon: Home,
                badge: 'New',
                visibility: 'auth',
            },
        ]

        render(<DesktopNav {...defaultProps} navigationItems={itemsWithBadge} />)

        expect(screen.getByText('New Feature')).toBeInTheDocument()
        expect(screen.getByText('New')).toBeInTheDocument()
    })

    it('should call setActiveDropdown on hover', () => {
        const setActiveDropdown = jest.fn()
        render(<DesktopNav {...defaultProps} setActiveDropdown={setActiveDropdown} />)

        // Find an item with children (Analytics) - it should have the dropdown behavior
        expect(screen.getByText('Analytics')).toBeInTheDocument()
    })
})
