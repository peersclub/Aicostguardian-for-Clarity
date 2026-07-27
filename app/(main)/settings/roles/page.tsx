import { Metadata } from 'next'
import RolesClient from './roles-client'

export const metadata: Metadata = {
    title: 'Roles & Permissions',
    description: 'Manage custom roles and access control',
}

export default function RolesPage() {
    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <RolesClient />
        </div>
    )
}
