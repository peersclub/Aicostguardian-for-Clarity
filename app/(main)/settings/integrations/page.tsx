'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Trash2, ExternalLink, AlertCircle } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import Link from 'next/link';

interface InstalledIntegration {
    id: string;
    integration: {
        id: string;
        name: string;
        description: string;
        logoUrl: string | null;
        slug: string;
        developer: {
            name: string;
            company: string | null;
        };
    };
    installedAt: string;
    scope: string;
}

export default function InstalledIntegrationsPage() {
    const [integrations, setIntegrations] = useState<InstalledIntegration[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isUninstalling, setIsUninstalling] = useState<string | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        fetchIntegrations();
    }, []);

    const fetchIntegrations = async () => {
        try {
            const response = await fetch('/api/marketplace/installed');
            if (!response.ok) throw new Error('Failed to fetch integrations');
            const data = await response.json();
            setIntegrations(data.installs);
        } catch (error) {
            console.error('Error fetching integrations:', error);
            toast({
                title: 'Error',
                description: 'Failed to load installed integrations',
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleUninstall = async (integrationId: string) => {
        if (!confirm('Are you sure you want to uninstall this integration? This action cannot be undone.')) {
            return;
        }

        setIsUninstalling(integrationId);
        try {
            const response = await fetch('/api/marketplace/install', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ integrationId }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to uninstall integration');
            }

            toast({
                title: 'Success',
                description: 'Integration uninstalled successfully',
            });

            // Remove from list
            setIntegrations(integrations.filter(i => i.integration.id !== integrationId));
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message,
                variant: 'destructive',
            });
        } finally {
            setIsUninstalling(null);
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Installed Integrations</h3>
                <p className="text-sm text-muted-foreground">
                    Manage third-party applications connected to your workspace.
                </p>
            </div>

            {integrations.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-10 text-center">
                        <div className="bg-muted p-4 rounded-full mb-4">
                            <AlertCircle className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-medium mb-2">No integrations installed</h3>
                        <p className="text-muted-foreground mb-6 max-w-sm">
                            You haven't installed any integrations yet. Browse the marketplace to find apps to connect.
                        </p>
                        <Link href="/marketplace">
                            <Button>Browse Marketplace</Button>
                        </Link>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-6">
                    {integrations.map((install) => (
                        <Card key={install.id}>
                            <CardContent className="p-6">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start gap-4">
                                        <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center overflow-hidden border">
                                            {install.integration.logoUrl ? (
                                                <img
                                                    src={install.integration.logoUrl}
                                                    alt={install.integration.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <span className="text-xl font-bold text-muted-foreground">
                                                    {install.integration.name.charAt(0)}
                                                </span>
                                            )}
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-lg">{install.integration.name}</h4>
                                            <p className="text-sm text-muted-foreground mb-2">
                                                by {install.integration.developer.company || install.integration.developer.name}
                                            </p>
                                            <p className="text-sm mb-3">{install.integration.description}</p>
                                            <div className="flex flex-wrap gap-2">
                                                {install.scope.split(' ').map((scope) => (
                                                    <Badge key={scope} variant="secondary" className="text-xs">
                                                        {scope}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <Link href={`/marketplace/${install.integration.slug}`}>
                                            <Button variant="outline" size="sm" className="w-full">
                                                <ExternalLink className="h-4 w-4 mr-2" />
                                                View Listing
                                            </Button>
                                        </Link>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            className="w-full"
                                            onClick={() => handleUninstall(install.integration.id)}
                                            disabled={isUninstalling === install.integration.id}
                                        >
                                            {isUninstalling === install.integration.id ? (
                                                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                            ) : (
                                                <Trash2 className="h-4 w-4 mr-2" />
                                            )}
                                            Uninstall
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
