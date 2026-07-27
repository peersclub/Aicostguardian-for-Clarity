import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Settings, Activity, Users } from 'lucide-react';

export const metadata: Metadata = {
    title: 'Developer Portal | AI Cost Guardian',
    description: 'Manage your integrations and applications',
};

export default async function DeveloperDashboard() {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
        redirect('/login?callbackUrl=/developer');
    }

    const integrations = await prisma.integration.findMany({
        where: {
            developerId: session.user.id,
        },
        include: {
            category: true,
            _count: {
                select: { installs: true }
            }
        },
        orderBy: {
            createdAt: 'desc',
        },
    });

    return (
        <div className="container mx-auto py-10 space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Developer Portal</h1>
                    <p className="text-muted-foreground mt-2">
                        Manage your integrations and view their performance.
                    </p>
                </div>
                <Link href="/developer/new">
                    <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        New Integration
                    </Button>
                </Link>
            </div>

            {integrations.length === 0 ? (
                <Card className="bg-muted/50 border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="rounded-full bg-background p-4 mb-4 shadow-sm">
                            <Activity className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-semibold">No integrations yet</h3>
                        <p className="text-muted-foreground max-w-sm mt-2 mb-6">
                            Create your first integration to start building on top of the AI Cost Guardian platform.
                        </p>
                        <Link href="/developer/new">
                            <Button>Create Integration</Button>
                        </Link>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {integrations.map((integration) => (
                        <Card key={integration.id} className="flex flex-col">
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div className="space-y-1">
                                        <CardTitle className="text-xl">{integration.name}</CardTitle>
                                        <CardDescription className="line-clamp-1">
                                            {integration.category?.name || 'Uncategorized'}
                                        </CardDescription>
                                    </div>
                                    {integration.logoUrl && (
                                        <img
                                            src={integration.logoUrl}
                                            alt={integration.name}
                                            className="h-10 w-10 rounded-lg object-cover bg-muted"
                                        />
                                    )}
                                </div>
                            </CardHeader>
                            <CardContent className="flex-1">
                                <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                                    {integration.description}
                                </p>
                                <div className="flex items-center text-sm text-muted-foreground">
                                    <Users className="mr-2 h-4 w-4" />
                                    {integration._count.installs} installs
                                </div>
                            </CardContent>
                            <CardFooter className="pt-4 border-t bg-muted/20">
                                <Link href={`/developer/${integration.id}`} className="w-full">
                                    <Button variant="outline" className="w-full">
                                        <Settings className="mr-2 h-4 w-4" />
                                        Manage
                                    </Button>
                                </Link>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
