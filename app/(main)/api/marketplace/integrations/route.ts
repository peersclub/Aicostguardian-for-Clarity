import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const category = searchParams.get('category');
        const search = searchParams.get('search');

        let whereClause: any = {
            isPublic: true,
        };

        if (category) {
            whereClause.category = {
                slug: category
            };
        }

        if (search) {
            whereClause.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } }
            ];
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
            orderBy: {
                isVerified: 'desc', // Verified apps first
                // Then by popularity (installs) - tricky with Prisma sort, so maybe just createdAt for now
                // or we can sort in memory if needed, but for now let's stick to simple sort
                createdAt: 'desc'
            }
        });

        return NextResponse.json({ integrations });
    } catch (error: any) {
        console.error('Error fetching marketplace integrations:', error);
        return NextResponse.json(
            { error: 'Failed to fetch integrations' },
            { status: 500 }
        );
    }
}
