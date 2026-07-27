import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const updateStatusSchema = z.object({
    id: z.string(),
    isVerified: z.boolean(),
});

export async function GET(req: NextRequest) {
    const session = await getServerSession(authOptions);

    if (!(session?.user as any)?.isSuperAdmin) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const integrations = await prisma.integration.findMany({
            include: {
                developer: {
                    select: {
                        name: true,
                        email: true,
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
    } catch (error) {
        console.error('Admin integrations fetch error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function PATCH(req: NextRequest) {
    const session = await getServerSession(authOptions);

    if (!(session?.user as any)?.isSuperAdmin) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const validation = updateStatusSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: 'Invalid request', details: validation.error.flatten() },
                { status: 400 }
            );
        }

        const { id, isVerified } = validation.data;

        const integration = await prisma.integration.update({
            where: { id },
            data: { isVerified },
        });

        return NextResponse.json({ integration });
    } catch (error) {
        console.error('Admin integration update error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
