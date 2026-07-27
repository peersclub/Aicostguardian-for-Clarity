import { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Check, Shield, User } from 'lucide-react';
import { AVAILABLE_SCOPES, getScopeDetails } from '@/lib/auth/scopes';

export const metadata: Metadata = {
    title: 'Authorize App | AI Cost Guardian',
};

export default async function AuthorizePage({
    searchParams,
}: {
    searchParams: { [key: string]: string | string[] | undefined };
}) {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
        const params = new URLSearchParams();
        Object.entries(searchParams).forEach(([key, value]) => {
            if (typeof value === 'string') params.set(key, value);
        });
        redirect(`/auth/signin?callbackUrl=${encodeURIComponent(`/oauth/authorize?${params.toString()}`)}`);
    }

    const clientId = searchParams.client_id as string;
    const redirectUri = searchParams.redirect_uri as string;
    const state = searchParams.state as string;
    const scopeParam = searchParams.scope as string;

    if (!clientId || !redirectUri) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <Card className="w-full max-w-md">
                    <CardHeader>
                        <CardTitle className="text-destructive flex items-center gap-2">
                            <AlertCircle className="h-5 w-5" />
                            Invalid Request
                        </CardTitle>
                        <CardDescription>
                            Missing required parameters.
                        </CardDescription>
                    </CardHeader>
                </Card>
            </div>
        );
    }

    const integration = await prisma.integration.findUnique({
        where: { clientId },
        include: { developer: true },
    });

    if (!integration) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <Card className="w-full max-w-md">
                    <CardHeader>
                        <CardTitle className="text-destructive">App Not Found</CardTitle>
                        <CardDescription>
                            The client ID provided does not match any registered application.
                        </CardDescription>
                    </CardHeader>
                </Card>
            </div>
        );
    }

    // Validate redirect URI
    if (integration.redirectUris && integration.redirectUris.length > 0) {
        if (!integration.redirectUris.includes(redirectUri)) {
            return (
                <div className="flex min-h-screen items-center justify-center">
                    <Card className="w-full max-w-md">
                        <CardHeader>
                            <CardTitle className="text-destructive">Invalid Redirect URI</CardTitle>
                            <CardDescription>
                                The redirect URI provided is not authorized for this application.
                            </CardDescription>
                        </CardHeader>
                    </Card>
                </div>
            );
        }
    }

    // Determine scopes to request
    // If scope param is provided, validate it against allowed scopes
    // If not, default to all scopes configured for the integration
    let requestedScopes: string[] = [];
    if (scopeParam) {
        requestedScopes = scopeParam.split(' ');
    } else {
        requestedScopes = integration.scopes;
    }

    // Filter out invalid scopes
    const validScopes = requestedScopes
        .map(s => getScopeDetails(s))
        .filter((s): s is NonNullable<typeof s> => !!s);

    return (
        <div className="flex min-h-screen items-center justify-center bg-muted/50 p-4">
            <Card className="w-full max-w-lg shadow-lg">
                <CardHeader className="text-center space-y-4 pb-2">
                    <div className="mx-auto h-20 w-20 rounded-2xl bg-muted flex items-center justify-center overflow-hidden border shadow-sm">
                        {integration.logoUrl ? (
                            <img src={integration.logoUrl} alt={integration.name} className="h-full w-full object-cover" />
                        ) : (
                            <span className="text-3xl font-bold text-muted-foreground">
                                {integration.name.charAt(0)}
                            </span>
                        )}
                    </div>
                    <div className="space-y-1">
                        <CardTitle className="text-2xl">{integration.name}</CardTitle>
                        <CardDescription>
                            wants to access your <strong>AI Cost Guardian</strong> account
                        </CardDescription>
                    </div>
                    <div className="text-sm text-muted-foreground bg-muted/50 py-1 px-3 rounded-full inline-block">
                        Developed by {integration.developer.company || integration.developer.name}
                    </div>
                </CardHeader>
                <CardContent className="space-y-6 pt-4">
                    <div className="space-y-3">
                        <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">Permissions Requested</h3>
                        <div className="space-y-3">
                            {validScopes.length > 0 ? (
                                validScopes.map((scope) => (
                                    <div key={scope.id} className="flex items-start gap-3 p-3 rounded-lg border bg-card">
                                        <div className="mt-0.5 bg-primary/10 p-1.5 rounded-full text-primary">
                                            <Check className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <div className="font-medium text-sm">{scope.label}</div>
                                            <div className="text-xs text-muted-foreground">{scope.description}</div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="flex items-center gap-2 text-sm text-muted-foreground p-3 border rounded-lg border-dashed">
                                    <User className="h-4 w-4" />
                                    Basic profile information only
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="text-xs text-muted-foreground text-center px-4">
                        By clicking Allow, you allow this app to use your information in accordance with their <a href={integration.website || '#'} className="underline hover:text-foreground">Terms of Service</a> and <a href={integration.website || '#'} className="underline hover:text-foreground">Privacy Policy</a>.
                    </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-3 bg-muted/20 pt-6">
                    <form action="/api/oauth/authorize/decision" method="POST" className="w-full">
                        <input type="hidden" name="client_id" value={clientId} />
                        <input type="hidden" name="redirect_uri" value={redirectUri} />
                        <input type="hidden" name="state" value={state || ''} />
                        <input type="hidden" name="scope" value={validScopes.map(s => s.id).join(' ')} />
                        <input type="hidden" name="decision" value="allow" />

                        <Button type="submit" className="w-full" size="lg">
                            Allow Access
                        </Button>
                    </form>
                    <form action="/api/oauth/authorize/decision" method="POST" className="w-full">
                        <input type="hidden" name="client_id" value={clientId} />
                        <input type="hidden" name="redirect_uri" value={redirectUri} />
                        <input type="hidden" name="state" value={state || ''} />
                        <input type="hidden" name="decision" value="deny" />

                        <Button type="submit" variant="ghost" className="w-full">
                            Cancel
                        </Button>
                    </form>
                </CardFooter>
            </Card>
        </div>
    );
}
