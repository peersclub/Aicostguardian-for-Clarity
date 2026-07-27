import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user || !(session.user as any)?.organizationId) {
            return NextResponse.json({ error: 'Unauthorized or no organization' }, { status: 401 });
        }

        const installs = await prisma.integrationInstall.findMany({
            where: {
                organizationId: (session.user as any).organizationId,
            },
            include: {
                integration: {
                    select: {
                        id: true,
                        name: true,
                        description: true,
                        logoUrl: true,
                        slug: true,
                        developer: {
                            select: {
                                name: true,
                                company: true,
                            }
                        }
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        return NextResponse.json({ installs });
    } catch (error) {
        console.error('Error fetching installed integrations:', error);
        return NextResponse.json(
            { error: 'Failed to fetch installed integrations' },
            { status: 500 }
        );
    }
}
