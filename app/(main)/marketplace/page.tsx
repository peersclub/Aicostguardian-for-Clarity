import { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Search, Filter, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export const metadata: Metadata = {
    title: 'App Marketplace | AI Cost Guardian',
    description: 'Discover and install integrations for your organization.',
};

export default async function MarketplacePage({
    searchParams,
}: {
    searchParams: { q?: string; category?: string };
}) {
    const query = searchParams.q;
    const categorySlug = searchParams.category;

    const whereClause: any = {
        isPublic: true,
    };

    if (query) {
        whereClause.OR = [
            { name: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
        ];
    }

    if (categorySlug) {
        whereClause.category = {
            slug: categorySlug,
        };
    }

    const [integrations, categories] = await Promise.all([
        prisma.integration.findMany({
            where: whereClause,
            include: {
                category: true,
                developer: {
                    select: { name: true, company: true },
                },
                _count: {
                    select: { installs: true },
                },
            },
            orderBy: {
                isVerified: 'desc',
            },
        }),
        prisma.integrationCategory.findMany({
            orderBy: { name: 'asc' },
        }),
    ]);

    return (
        <div className="container mx-auto py-10 space-y-8">
            <div className="flex flex-col space-y-4 md:flex-row md:justify-between md:items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">App Marketplace</h1>
                    <p className="text-muted-foreground mt-2">
                        Supercharge your workflow with community-built integrations.
                    </p>
                </div>
                <div className="flex w-full md:w-auto space-x-2">
                    <form className="flex w-full md:w-80 space-x-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                name="q"
                                placeholder="Search apps..."
                                className="pl-8"
                                defaultValue={query}
                            />
                        </div>
                        <Button type="submit" variant="secondary">
                            Search
                        </Button>
                    </form>
                </div>
            </div>

            <div className="flex flex-col md:flex-row gap-8">
                {/* Sidebar Filters */}
                <aside className="w-full md:w-64 space-y-6">
                    <div>
                        <h3 className="mb-4 text-lg font-semibold flex items-center">
                            <Filter className="mr-2 h-4 w-4" />
                            Categories
                        </h3>
                        <div className="flex flex-wrap gap-2 md:flex-col md:gap-1">
                            <Link
                                href="/marketplace"
                                className={`px-3 py-2 rounded-md text-sm transition-colors ${!categorySlug
                                        ? 'bg-secondary text-secondary-foreground font-medium'
                                        : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                All Categories
                            </Link>
                            {categories.map((category) => (
                                <Link
                                    key={category.id}
                                    href={`/marketplace?category=${category.slug}`}
                                    className={`px-3 py-2 rounded-md text-sm transition-colors ${categorySlug === category.slug
                                            ? 'bg-secondary text-secondary-foreground font-medium'
                                            : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                                        }`}
                                >
                                    {category.name}
                                </Link>
                            ))}
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <div className="flex-1">
                    {integrations.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 text-center border rounded-lg bg-muted/10">
                            <div className="rounded-full bg-muted p-4 mb-4">
                                <Search className="h-8 w-8 text-muted-foreground" />
                            </div>
                            <h3 className="text-lg font-semibold">No apps found</h3>
                            <p className="text-muted-foreground mt-2">
                                Try adjusting your search or filters to find what you're looking for.
                            </p>
                            <Link href="/marketplace" className="mt-4">
                                <Button variant="outline">Clear Filters</Button>
                            </Link>
                        </div>
                    ) : (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {integrations.map((integration) => (
                                <Link key={integration.id} href={`/marketplace/${integration.slug}`} className="group">
                                    <Card className="h-full flex flex-col transition-all hover:shadow-md hover:border-primary/50">
                                        <CardHeader className="flex flex-row items-start gap-4 space-y-0">
                                            <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 overflow-hidden">
                                                {integration.logoUrl ? (
                                                    <img src={integration.logoUrl} alt={integration.name} className="h-full w-full object-cover" />
                                                ) : (
                                                    <span className="text-lg font-bold text-muted-foreground">
                                                        {integration.name.charAt(0)}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="space-y-1 flex-1 min-w-0">
                                                <CardTitle className="text-base line-clamp-1 group-hover:text-primary transition-colors">
                                                    {integration.name}
                                                </CardTitle>
                                                <CardDescription className="text-xs">
                                                    by {integration.developer.company || integration.developer.name || 'Unknown'}
                                                </CardDescription>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="flex-1">
                                            <p className="text-sm text-muted-foreground line-clamp-3">
                                                {integration.description}
                                            </p>
                                        </CardContent>
                                        <CardFooter className="pt-0 flex items-center justify-between text-xs text-muted-foreground">
                                            <div className="flex items-center">
                                                <Star className="mr-1 h-3 w-3 fill-current text-amber-400" />
                                                <span>{integration._count.installs > 0 ? integration._count.installs : 'New'}</span>
                                            </div>
                                            {integration.isVerified && (
                                                <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">
                                                    Verified
                                                </Badge>
                                            )}
                                        </CardFooter>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
