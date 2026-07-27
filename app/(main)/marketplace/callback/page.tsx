'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';

export default function CallbackPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [error, setError] = useState<string>('');
    const [tokens, setTokens] = useState<any>(null);

    useEffect(() => {
        const code = searchParams.get('code');
        const errorParam = searchParams.get('error');

        if (errorParam) {
            setStatus('error');
            setError(errorParam);
            return;
        }

        if (!code) {
            setStatus('error');
            setError('No authorization code received');
            return;
        }

        // Simulate the token exchange that the external app would do
        // In a real app, this would happen on the app's backend
        // We need the client_id and client_secret to exchange the code
        // For this demo, we'll prompt the user or hardcode/fetch them?
        // Actually, we can't easily get the secret here securely.

        // However, for the purpose of the "IntegrationInstall" flow we implemented in /api/oauth/token,
        // we need to call it.

        // Since this is a demo callback page hosted ON the platform, maybe we can cheat a bit?
        // Or we just display the code and say "Now the app would exchange this code".

        // But the user wants to see "IntegrationInstall" updated.
        // And `api/oauth/token` does that.

        // Let's try to fetch the integration details (including secret?) - NO, secret is hidden.

        // Alternative: The "Install" button could have stored the client_id in localStorage?
        // But we still need the secret.

        // Maybe we just show the code and instructions?
        // "Authorization Successful! Code: ..."

        // But the user asked to "securely exchange authorization codes for accessToken".

        // If I want to verify the FULL flow, I need a way to call `/api/oauth/token`.
        // Maybe I can make a "Test Token Exchange" button on this page that asks for the Client Secret?
        // The developer (User) knows the secret from the dashboard.

        setStatus('success');
    }, [searchParams]);

    const handleExchange = async () => {
        const code = searchParams.get('code');
        const clientId = prompt('Enter Client ID:');
        const clientSecret = prompt('Enter Client Secret:');

        if (!clientId || !clientSecret || !code) return;

        setStatus('loading');
        try {
            const response = await fetch('/api/oauth/token', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    client_id: clientId,
                    client_secret: clientSecret,
                    code,
                    grant_type: 'authorization_code',
                    redirect_uri: window.location.origin + window.location.pathname
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error_description || data.error || 'Failed to exchange token');
            }

            setTokens(data);
            setStatus('success');
        } catch (err: any) {
            setStatus('error');
            setError(err.message);
        }
    };

    return (
        <div className="container mx-auto py-20 max-w-md">
            <Card>
                <CardHeader>
                    <CardTitle className="text-center">Authorization Status</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center space-y-4">
                    {status === 'loading' && (
                        <>
                            <Loader2 className="h-12 w-12 animate-spin text-primary" />
                            <p>Processing authorization...</p>
                        </>
                    )}

                    {status === 'success' && !tokens && (
                        <>
                            <CheckCircle className="h-12 w-12 text-green-500" />
                            <p className="text-center font-medium">Authorization Code Received!</p>
                            <div className="bg-muted p-2 rounded text-xs break-all w-full">
                                {searchParams.get('code')}
                            </div>
                            <p className="text-sm text-muted-foreground text-center">
                                In a real app, the backend would now exchange this code for an access token.
                            </p>
                            <Button onClick={handleExchange} className="w-full">
                                Test Token Exchange
                            </Button>
                        </>
                    )}

                    {status === 'success' && tokens && (
                        <>
                            <CheckCircle className="h-12 w-12 text-green-500" />
                            <p className="text-center font-medium">Token Exchange Successful!</p>
                            <div className="space-y-2 w-full">
                                <div className="text-xs font-semibold">Access Token:</div>
                                <div className="bg-muted p-2 rounded text-xs break-all">
                                    {tokens.access_token}
                                </div>
                                <div className="text-xs font-semibold">Refresh Token:</div>
                                <div className="bg-muted p-2 rounded text-xs break-all">
                                    {tokens.refresh_token}
                                </div>
                            </div>
                            <Button onClick={() => router.push('/marketplace')} variant="outline" className="w-full mt-4">
                                Back to Marketplace
                            </Button>
                        </>
                    )}

                    {status === 'error' && (
                        <>
                            <XCircle className="h-12 w-12 text-red-500" />
                            <p className="font-medium text-red-500">Authorization Failed</p>
                            <p className="text-sm text-center text-muted-foreground">{error}</p>
                            <Button onClick={() => router.push('/marketplace')} variant="outline" className="w-full mt-4">
                                Back to Marketplace
                            </Button>
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
