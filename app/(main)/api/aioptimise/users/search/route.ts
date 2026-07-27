import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions) as any;
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const searchParams = request.nextUrl.searchParams;
        const query = searchParams.get('q');
        const threadId = searchParams.get('threadId');

        if (!query || query.length < 2) {
            return NextResponse.json({ users: [] });
        }

        // Get current user with their org
        const currentUser = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { id: true, organizationId: true }
        });

        if (!currentUser?.organizationId) {
            return NextResponse.json({ users: [] });
        }

        // Get all members of the current organization via OrganizationMember table
        // This supports multi-org membership
        const orgMembers = await prisma.organizationMember.findMany({
            where: {
                organizationId: currentUser.organizationId,
                isActive: true
            },
            select: { userId: true }
        });

        const orgMemberIds = orgMembers.map(m => m.userId);

        // Search users who are members of this organization
        const whereClause: any = {
            id: { in: orgMemberIds },
            OR: [
                { name: { contains: query, mode: 'insensitive' } },
                { email: { contains: query, mode: 'insensitive' } }
            ],
            NOT: {
                id: session.user.id // Exclude current user
            }
        };

        const users = await prisma.user.findMany({
            where: whereClause,
            select: {
                id: true,
                name: true,
                email: true,
                image: true,
                jobTitle: true
            },
            take: 10
        });

        // If threadId is provided, check collaboration status
        let results = users.map(user => ({
            ...user,
            isCollaborator: false
        }));

        if (threadId) {
            const collaborators = await prisma.threadCollaborator.findMany({
                where: {
                    threadId,
                    userId: { in: users.map(u => u.id) }
                },
                select: { userId: true }
            });

            const collaboratorIds = new Set(collaborators.map(c => c.userId));

            results = results.map(user => ({
                ...user,
                isCollaborator: collaboratorIds.has(user.id)
            }));
        }

        return NextResponse.json({ users: results });
    } catch (error) {
        console.error('User search error:', error);
        return NextResponse.json(
            { error: 'Failed to search users' },
            { status: 500 }
        );
    }
}
