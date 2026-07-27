import { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Check, ExternalLink, Globe, ShieldCheck, Users } from 'lucide-react';
import InstallButton from './install-button';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
    const integration = await prisma.integration.findUnique({
        where: { slug: params.slug },
        select: { name: true, description: true },
    });

    if (!integration) {
        return {
            title: 'App Not Found',
        };
    }

    return {
        title: `${integration.name} | AI Cost Guardian Marketplace`,
        description: integration.description,
    };
}

export default async function AppListingPage({ params }: { params: { slug: string } }) {
    const session = await getServerSession(authOptions);
    const integration = await prisma.integration.findUnique({
        where: { slug: params.slug },
        include: {
            category: true,
            developer: {
                select: { name: true, company: true, image: true },
            },
            _count: {
                select: { installs: true },
            },
        },
    });

    if (!integration || (!integration.isPublic && integration.developerId !== session?.user?.id)) {
        notFound();
    }

    // Check if already installed
    let isInstalled = false;
    if (session?.user && (session.user as any).organizationId) {
        const install = await prisma.integrationInstall.findUnique({
            where: {
                organizationId_integrationId: {
                    organizationId: (session.user as any).organizationId,
                    integrationId: integration.id,
                },
            },
        });
        isInstalled = !!install;
    }

    return (
        <div className="container mx-auto py-10 max-w-4xl">
            <div className="mb-8">
                <Link href="/marketplace" className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Marketplace
                </Link>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
                {/* Main Content */}
                <div className="md:col-span-2 space-y-8">
                    <div className="flex items-start gap-6">
                        <div className="h-24 w-24 rounded-2xl bg-muted flex items-center justify-center flex-shrink-0 overflow-hidden border shadow-sm">
                            {integration.logoUrl ? (
                                <img src={integration.logoUrl} alt={integration.name} className="h-full w-full object-cover" />
                            ) : (
                                <span className="text-4xl font-bold text-muted-foreground">
                                    {integration.name.charAt(0)}
                                </span>
                            )}
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center gap-3">
                                <h1 className="text-3xl font-bold tracking-tight">{integration.name}</h1>
                                {integration.isVerified && (
                                    <Badge variant="secondary" className="gap-1">
                                        <ShieldCheck className="h-3 w-3" />
                                        Verified
                                    </Badge>
                                )}
                            </div>
                            <p className="text-lg text-muted-foreground">
                                {integration.description}
                            </p>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground pt-2">
                                <div className="flex items-center gap-1">
                                    <Users className="h-4 w-4" />
                                    <span>{integration._count.installs} active installs</span>
                                </div>
                                {integration.category && (
                                    <Badge variant="outline">{integration.category.name}</Badge>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="prose prose-gray max-w-none dark:prose-invert">
                        <h3>About this integration</h3>
                        <p>
                            {/* In a real app, this would be a rich text description */}
                            This integration allows you to connect {integration.name} with your AI Cost Guardian workspace.
                            Sync data, receive alerts, and optimize your AI spending directly from your preferred tools.
                        </p>

                        <h3>Permissions</h3>
                        <p>This app requires access to:</p>
                        <ul>
                            {integration.scopes.length > 0 ? (
                                integration.scopes.map((scope) => (
                                    <li key={scope}>{scope}</li>
                                ))
                            ) : (
                                <li>Basic profile information</li>
                            )}
                        </ul>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-6 space-y-6">
                        <div className="space-y-2">
                            <h3 className="font-semibold">Get started</h3>
                            <InstallButton
                                integrationId={integration.id}
                                clientId={integration.clientId}
                                redirectUris={integration.redirectUris}
                                isInstalled={isInstalled}
                                isAuthenticated={!!session}
                                scopes={integration.scopes}
                            />
                        </div>

                        <div className="space-y-4 pt-4 border-t">
                            <div className="space-y-1">
                                <h4 className="text-sm font-medium text-muted-foreground">Developer</h4>
                                <div className="flex items-center gap-2">
                                    <div className="font-medium">
                                        {integration.developer.company || integration.developer.name}
                                    </div>
                                </div>
                            </div>

                            {integration.website && (
                                <div className="space-y-1">
                                    <h4 className="text-sm font-medium text-muted-foreground">Website</h4>
                                    <a
                                        href={integration.website}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sm text-primary hover:underline flex items-center gap-1"
                                    >
                                        <Globe className="h-3 w-3" />
                                        Visit site <ExternalLink className="h-3 w-3" />
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
