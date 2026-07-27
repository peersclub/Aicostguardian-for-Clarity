import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { z } from 'zod';

// Schema for creating an integration
const createIntegrationSchema = z.object({
    name: z.string().min(2),
    description: z.string().min(10),
    website: z.string().url().optional().or(z.literal('')),
    categoryId: z.string().optional(),
    scopes: z.array(z.string()).default([]),
    redirectUris: z.array(z.string().url()).default([]),
    isPublic: z.boolean().default(false),
});

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const view = searchParams.get('view'); // 'mine' or 'marketplace'

        let whereClause: any = {};

        if (view === 'mine') {
            // Show integrations created by the user
            whereClause = { developerId: session.user.id };
        } else {
            // Show public integrations or verified ones
            whereClause = {
                OR: [
                    { isPublic: true },
                    { developerId: session.user.id } // Also show own unlisted apps
                ]
            };
        }

        const integrations = await prisma.integration.findMany({
            where: whereClause,
            include: {
                category: true,
                developer: {
                    select: {
                        name: true,
                        company: true,
                    }
                },
                _count: {
                    select: { installs: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        return NextResponse.json({ integrations });
    } catch (error: any) {
        console.error('Error fetching integrations:', error);
        return NextResponse.json(
            { error: 'Failed to fetch integrations' },
            { status: 500 }
        );
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const validatedData = createIntegrationSchema.parse(body);

        // Generate a slug from the name
        const slug = validatedData.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)+/g, '');

        // Check if slug exists
        const existing = await prisma.integration.findUnique({
            where: { slug }
        });

        if (existing) {
            return NextResponse.json(
                { error: 'Integration with this name already exists' },
                { status: 409 }
            );
        }

        // Create the integration
        const integration = await prisma.integration.create({
            data: {
                ...validatedData,
                slug,
                developerId: session.user.id,
                // Client ID and Secret are generated automatically by default or we can generate them here
                // The schema has @default(cuid()) for clientId, but we might want a more standard format
                // For now, let's rely on the schema defaults for ID and generate a secret
                clientSecret: `sec_${Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)}`,
            }
        });

        return NextResponse.json({ integration }, { status: 201 });
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: error.errors }, { status: 400 });
        }
        console.error('Error creating integration:', error);
        return NextResponse.json(
            { error: 'Failed to create integration' },
            { status: 500 }
        );
    }
}
