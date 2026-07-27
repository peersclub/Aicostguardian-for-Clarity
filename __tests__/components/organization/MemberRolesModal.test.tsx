// Component Test: MemberRolesModal
/// <reference types="jest" />

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemberRolesModal } from '@/app/(main)/organization/members/member-roles-modal'

// Mock the useToast hook
const mockToast = jest.fn()
jest.mock('@/components/ui/use-toast', () => ({
    useToast: () => ({ toast: mockToast })
}))

// Mock fetch
global.fetch = jest.fn()

const mockRoles = [
    { id: 'role-1', name: 'Developer' },
    { id: 'role-2', name: 'Designer' },
    { id: 'role-3', name: 'Manager' }
]

const defaultProps = {
    isOpen: true,
    onClose: jest.fn(),
    memberId: 'member-1',
    memberName: 'John Doe',
    currentRoles: [{ id: 'role-1', name: 'Developer' }],
    onSuccess: jest.fn()
}

// Store original fetch
const originalFetch = global.fetch

describe('MemberRolesModal', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        // Create a fresh mock for each test
        global.fetch = jest.fn()
    })

    afterEach(() => {
        // Restore original fetch
        global.fetch = originalFetch
    })

    describe('Rendering', () => {
        it('should render the modal when open', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve({ roles: mockRoles })
            })

            render(<MemberRolesModal {...defaultProps} />)

            expect(screen.getByText('Manage Roles')).toBeInTheDocument()
            expect(screen.getByText(/John Doe/)).toBeInTheDocument()
        })

        it('should not render content when closed', () => {
            const { container } = render(
                <MemberRolesModal {...defaultProps} isOpen={false} />
            )

            expect(container.querySelector('[role="dialog"]')).not.toBeInTheDocument()
        })

        it('should show loading state while fetching roles', async () => {
            (global.fetch as jest.Mock).mockImplementation(() =>
                new Promise(resolve => setTimeout(() => resolve({
                    ok: true,
                    json: () => Promise.resolve({ roles: mockRoles })
                }), 1000))
            )

            render(<MemberRolesModal {...defaultProps} />)

            // The loading spinner should be present
            expect(document.querySelector('.animate-spin')).toBeInTheDocument()
        })

        it('should display available roles after loading', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve({ roles: mockRoles })
            })

            render(<MemberRolesModal {...defaultProps} />)

            await waitFor(() => {
                expect(screen.getByText('Developer')).toBeInTheDocument()
                expect(screen.getByText('Designer')).toBeInTheDocument()
                expect(screen.getByText('Manager')).toBeInTheDocument()
            })
        })

        it('should show message when no roles are defined', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve({ roles: [] })
            })

            render(<MemberRolesModal {...defaultProps} currentRoles={[]} />)

            await waitFor(() => {
                expect(screen.getByText(/No custom roles defined/i)).toBeInTheDocument()
            })
        })
    })

    describe('Role Selection', () => {
        it('should pre-select current roles', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve({ roles: mockRoles })
            })

            render(<MemberRolesModal {...defaultProps} />)

            await waitFor(() => {
                const developerCheckbox = screen.getByRole('checkbox', { name: /Developer/i })
                expect(developerCheckbox).toBeChecked()
            })
        })

        it('should toggle role selection on click', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve({ roles: mockRoles })
            })

            render(<MemberRolesModal {...defaultProps} currentRoles={[]} />)

            await waitFor(() => {
                expect(screen.getByText('Developer')).toBeInTheDocument()
            })

            const developerCheckbox = screen.getByRole('checkbox', { name: /Developer/i })
            fireEvent.click(developerCheckbox)

            expect(developerCheckbox).toBeChecked()

            // Click again to uncheck
            fireEvent.click(developerCheckbox)
            expect(developerCheckbox).not.toBeChecked()
        })
    })

    describe('Save Functionality', () => {
        it('should call save API with selected roles', async () => {
            (global.fetch as jest.Mock)
                .mockResolvedValueOnce({
                    ok: true,
                    json: () => Promise.resolve({ roles: mockRoles })
                })
                .mockResolvedValueOnce({
                    ok: true,
                    json: () => Promise.resolve({ success: true })
                })

            render(<MemberRolesModal {...defaultProps} />)

            await waitFor(() => {
                expect(screen.getByText('Developer')).toBeInTheDocument()
            })

            const saveButton = screen.getByRole('button', { name: /Save Changes/i })
            fireEvent.click(saveButton)

            await waitFor(() => {
                expect(global.fetch).toHaveBeenCalledWith(
                    '/api/organization/members/member-1/roles',
                    expect.objectContaining({
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: expect.any(String)
                    })
                )
            })
        })

        it('should call onSuccess after successful save', async () => {
            (global.fetch as jest.Mock)
                .mockResolvedValueOnce({
                    ok: true,
                    json: () => Promise.resolve({ roles: mockRoles })
                })
                .mockResolvedValueOnce({
                    ok: true,
                    json: () => Promise.resolve({ success: true })
                })

            render(<MemberRolesModal {...defaultProps} />)

            await waitFor(() => {
                expect(screen.getByText('Developer')).toBeInTheDocument()
            })

            const saveButton = screen.getByRole('button', { name: /Save Changes/i })
            fireEvent.click(saveButton)

            await waitFor(() => {
                expect(defaultProps.onSuccess).toHaveBeenCalled()
            })
        })

        it('should call onClose after successful save', async () => {
            (global.fetch as jest.Mock)
                .mockResolvedValueOnce({
                    ok: true,
                    json: () => Promise.resolve({ roles: mockRoles })
                })
                .mockResolvedValueOnce({
                    ok: true,
                    json: () => Promise.resolve({ success: true })
                })

            render(<MemberRolesModal {...defaultProps} />)

            await waitFor(() => {
                expect(screen.getByText('Developer')).toBeInTheDocument()
            })

            const saveButton = screen.getByRole('button', { name: /Save Changes/i })
            fireEvent.click(saveButton)

            await waitFor(() => {
                expect(defaultProps.onClose).toHaveBeenCalled()
            })
        })

        it('should show success toast after saving', async () => {
            (global.fetch as jest.Mock)
                .mockResolvedValueOnce({
                    ok: true,
                    json: () => Promise.resolve({ roles: mockRoles })
                })
                .mockResolvedValueOnce({
                    ok: true,
                    json: () => Promise.resolve({ success: true })
                })

            render(<MemberRolesModal {...defaultProps} />)

            await waitFor(() => {
                expect(screen.getByText('Developer')).toBeInTheDocument()
            })

            const saveButton = screen.getByRole('button', { name: /Save Changes/i })
            fireEvent.click(saveButton)

            await waitFor(() => {
                expect(mockToast).toHaveBeenCalledWith(expect.objectContaining({
                    title: 'Roles Updated'
                }))
            })
        })
    })

    describe('Error Handling', () => {
        it('should show error toast when fetching roles fails', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: false,
                json: () => Promise.resolve({ error: 'Failed to fetch' })
            })

            render(<MemberRolesModal {...defaultProps} />)

            await waitFor(() => {
                expect(mockToast).toHaveBeenCalledWith(expect.objectContaining({
                    title: 'Error',
                    variant: 'destructive'
                }))
            })
        })

        it('should show error toast when save fails', async () => {
            (global.fetch as jest.Mock)
                .mockResolvedValueOnce({
                    ok: true,
                    json: () => Promise.resolve({ roles: mockRoles })
                })
                .mockResolvedValueOnce({
                    ok: false,
                    json: () => Promise.resolve({ error: 'Failed to update' })
                })

            render(<MemberRolesModal {...defaultProps} />)

            await waitFor(() => {
                expect(screen.getByText('Developer')).toBeInTheDocument()
            })

            const saveButton = screen.getByRole('button', { name: /Save Changes/i })
            fireEvent.click(saveButton)

            await waitFor(() => {
                expect(mockToast).toHaveBeenCalledWith(expect.objectContaining({
                    title: 'Error',
                    variant: 'destructive'
                }))
            })
        })
    })

    describe('Cancel Button', () => {
        it('should call onClose when cancel button is clicked', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve({ roles: mockRoles })
            })

            render(<MemberRolesModal {...defaultProps} />)

            await waitFor(() => {
                expect(screen.getByText('Developer')).toBeInTheDocument()
            })

            const cancelButton = screen.getByRole('button', { name: /Cancel/i })
            fireEvent.click(cancelButton)

            expect(defaultProps.onClose).toHaveBeenCalled()
        })
    })

    describe('API Calls', () => {
        it('should fetch roles from correct endpoint', async () => {
            (global.fetch as jest.Mock).mockResolvedValueOnce({
                ok: true,
                json: () => Promise.resolve({ roles: mockRoles })
            })

            render(<MemberRolesModal {...defaultProps} />)

            await waitFor(() => {
                expect(global.fetch).toHaveBeenCalledWith('/api/organization/roles')
            })
        })

        it('should not fetch roles when modal is closed', () => {
            render(<MemberRolesModal {...defaultProps} isOpen={false} />)

            expect(global.fetch).not.toHaveBeenCalled()
        })
    })
})
