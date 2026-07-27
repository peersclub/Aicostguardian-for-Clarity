'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, Check, Plus } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useRouter } from 'next/navigation';

interface InstallButtonProps {
    integrationId: string;
    clientId: string;
    redirectUris: string[];
    isInstalled: boolean;
    isAuthenticated: boolean;
    scopes: string[];
}

export default function InstallButton({
    integrationId,
    clientId,
    redirectUris,
    isInstalled,
    isAuthenticated,
    scopes
}: InstallButtonProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [installed, setInstalled] = useState(isInstalled);
    const { toast } = useToast();
    const router = useRouter();

    const handleInstall = async () => {
        if (!isAuthenticated) {
            router.push(`/login?callbackUrl=${window.location.pathname}`);
            return;
        }

        // If there are redirect URIs, use the first one for the OAuth flow
        if (redirectUris && redirectUris.length > 0) {
            const redirectUri = redirectUris[0];
            const state = Math.random().toString(36).substring(7); // Simple state generation
            const scopeString = scopes.join(' ');
            const authUrl = `/api/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(scopeString)}&state=${state}`;
            router.push(authUrl);
            return;
        }

        // Fallback to stub install if no redirect URI (for internal apps or testing)
        setIsLoading(true);
        try {
            const response = await fetch('/api/marketplace/install', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ integrationId }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to install integration');
            }

            setInstalled(true);
            toast({
                title: 'Success',
                description: 'Integration installed successfully',
            });
            router.refresh();
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message,
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    };

    if (installed) {
        return (
            <Button variant="outline" className="w-full cursor-default bg-green-50 text-green-700 hover:bg-green-50 hover:text-green-700 border-green-200">
                <Check className="mr-2 h-4 w-4" />
                Installed
            </Button>
        );
    }

    return (
        <Button
            className="w-full"
            onClick={handleInstall}
            disabled={isLoading}
        >
            {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
                <Plus className="mr-2 h-4 w-4" />
            )}
            Install App
        </Button>
    );
}
