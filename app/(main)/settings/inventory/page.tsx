'use client';

import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import PageInventoryPage from '@/app/(main)/page-inventory/page';

export default function SettingsInventoryPage() {
    const { data: session, status } = useSession();

    if (status === 'loading') {
        return (
            <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-500"></div>
            </div>
        );
    }

    // Check if user is victor@aicostguardian.com
    if (session?.user?.email !== 'victor@aicostguardian.com') {
        redirect('/settings');
    }

    return <PageInventoryPage />;
}
