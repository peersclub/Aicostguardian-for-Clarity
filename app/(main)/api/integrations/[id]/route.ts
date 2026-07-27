import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { z } from 'zod';

// Schema for updating an integration
const updateIntegrationSchema = z.object({
    name: z.string().min(2).optional(),
    description: z.string().min(10).optional(),
    website: z.string().url().optional().or(z.literal('')).optional(),
    categoryId: z.string().optional(),
    scopes: z.array(z.string()).optional(),
    redirectUris: z.array(z.string().url()).optional(),
    isPublic: z.boolean().optional(),
    webhookUrl: z.string().url().optional().or(z.literal('')).optional(),
    tools: z.array(z.any()).optional(),
    toolUrl: z.string().url().optional().or(z.literal('')).optional(),
});

export async function GET(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const integration = await prisma.integration.findUnique({
            where: { id: params.id },
            include: {
                category: true,
                developer: {
                    select: {
                        id: true,
                        name: true,
                        company: true,
                    }
                },
                _count: {
                    select: { installs: true }
                }
            }
        });

        if (!integration) {
            return NextResponse.json({ error: 'Integration not found' }, { status: 404 });
        }

        // Check visibility
        const isDeveloper = integration.developerId === session.user.id;
        if (!integration.isPublic && !isDeveloper) {
            return NextResponse.json({ error: 'Integration not found' }, { status: 404 });
        }

        // Hide secret if not developer
        if (!isDeveloper) {
            (integration as any).clientSecret = undefined;
            (integration as any).webhookSecret = undefined;
        }

        return NextResponse.json({ integration });
    } catch (error: any) {
        console.error('Error fetching integration:', error);
        return NextResponse.json(
            { error: 'Failed to fetch integration' },
            { status: 500 }
        );
    }
}

export async function PATCH(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const validatedData = updateIntegrationSchema.parse(body);

        const integration = await prisma.integration.findUnique({
            where: { id: params.id }
        });

        if (!integration) {
            return NextResponse.json({ error: 'Integration not found' }, { status: 404 });
        }

        if (integration.developerId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const updatedIntegration = await prisma.integration.update({
            where: { id: params.id },
            data: validatedData
        });

        return NextResponse.json({ integration: updatedIntegration });
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: error.errors }, { status: 400 });
        }
        console.error('Error updating integration:', error);
        return NextResponse.json(
            { error: 'Failed to update integration' },
            { status: 500 }
        );
    }
}

export async function DELETE(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const integration = await prisma.integration.findUnique({
            where: { id: params.id }
        });

        if (!integration) {
            return NextResponse.json({ error: 'Integration not found' }, { status: 404 });
        }

        if (integration.developerId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        await prisma.integration.delete({
            where: { id: params.id }
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Error deleting integration:', error);
        return NextResponse.json(
            { error: 'Failed to delete integration' },
            { status: 500 }
        );
    }
}
