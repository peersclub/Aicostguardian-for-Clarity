import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import RolesClient from '@/app/(main)/settings/roles/roles-client'

// Mock components
jest.mock('@/components/ui/button', () => ({
    Button: ({ children, onClick, disabled, variant }: any) => (
        <button onClick={onClick} disabled={disabled} data-variant={variant}>{children}</button>
    )
}))

jest.mock('@/components/ui/dialog', () => ({
    Dialog: ({ children, open }: any) => open ? <div>{children}</div> : null,
    DialogContent: ({ children }: any) => <div>{children}</div>,
    DialogHeader: ({ children }: any) => <div>{children}</div>,
    DialogTitle: ({ children }: any) => <div>{children}</div>,
    DialogDescription: ({ children }: any) => <div>{children}</div>,
    DialogFooter: ({ children }: any) => <div>{children}</div>,
    DialogTrigger: ({ children }: any) => <div>{children}</div>,
}))

jest.mock('@/components/ui/input', () => ({
    Input: ({ value, onChange, placeholder }: any) => (
        <input value={value} onChange={onChange} placeholder={placeholder} />
    )
}))

jest.mock('@/components/ui/checkbox', () => ({
    Checkbox: ({ checked, onCheckedChange, id }: any) => (
        <input type="checkbox" id={id} checked={checked} onChange={() => onCheckedChange(!checked)} />
    )
}))

jest.mock('@/components/ui/use-toast', () => ({
    useToast: () => ({
        toast: jest.fn()
    })
}))

// Mock fetch
const mockFetch = jest.fn()

describe('RolesClient', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        // Override window.fetch to bypass any MSW or other handlers
        jest.spyOn(window, 'fetch').mockImplementation(mockFetch)

        mockFetch.mockResolvedValue({
            ok: true,
            json: async () => ({
                roles: [
                    { id: 'role-1', name: 'Test Role', permissions: [{ id: 'perm-1', resource: 'invoices', action: 'read' }] }
                ],
                availablePermissions: [
                    { id: 'perm-1', resource: 'invoices', action: 'read' },
                    { id: 'perm-2', resource: 'invoices', action: 'write' }
                ]
            })
        })
    })

    it('should render roles and allow editing', async () => {
        render(<RolesClient />)

        // Wait for roles to load
        await waitFor(() => {
            expect(screen.getByText('Test Role')).toBeInTheDocument()
        })

        // Click Edit
        const editButtons = screen.getAllByText('Edit')
        fireEvent.click(editButtons[0])

        // Verify edit dialog opens and shows role name
        expect(screen.getByDisplayValue('Test Role')).toBeInTheDocument()

        // Change role name
        fireEvent.change(screen.getByDisplayValue('Test Role'), { target: { value: 'Updated Role' } })

        // Mock update response
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ id: 'role-1', name: 'Updated Role', permissions: [] })
        })

        // Click Save
        fireEvent.click(screen.getByText('Save Changes'))

        // Verify API call
        await waitFor(() => {
            expect(mockFetch).toHaveBeenCalledWith('/api/organization/roles/role-1', expect.objectContaining({
                method: 'PUT',
                body: expect.stringContaining('Updated Role')
            }))
        })
    })

    it('should render roles and allow deleting', async () => {
        render(<RolesClient />)

        // Wait for roles to load
        await waitFor(() => {
            expect(screen.getByText('Test Role')).toBeInTheDocument()
        })

        // Click Delete
        const deleteButtons = screen.getAllByText('Delete')
        fireEvent.click(deleteButtons[0])

        // Verify confirmation dialog
        expect(screen.getByText(/Are you sure you want to delete/)).toBeInTheDocument()

        // Mock delete response
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ success: true })
        })

        // Click Delete in confirmation
        fireEvent.click(screen.getByRole('button', { name: /Delete Role/i }))

        // Verify API call
        await waitFor(() => {
            expect(mockFetch).toHaveBeenCalledWith('/api/organization/roles/role-1', expect.objectContaining({
                method: 'DELETE'
            }))
        })
    })
})
