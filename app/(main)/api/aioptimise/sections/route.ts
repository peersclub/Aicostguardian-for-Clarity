import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const sections = await prisma.threadSection.findMany({
            where: { userId: user.id },
            orderBy: { order: 'asc' },
        });

        return NextResponse.json(sections);
    } catch (error) {
        console.error('Failed to fetch sections:', error);
        return NextResponse.json(
            { error: 'Failed to fetch sections' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { name } = body;

        if (!name) {
            return NextResponse.json({ error: 'Name is required' }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Get max order
        const lastSection = await prisma.threadSection.findFirst({
            where: { userId: user.id },
            orderBy: { order: 'desc' },
        });

        const order = (lastSection?.order ?? -1) + 1;

        const section = await prisma.threadSection.create({
            data: {
                name,
                userId: user.id,
                order,
            },
        });

        return NextResponse.json(section);
    } catch (error) {
        console.error('Failed to create section:', error);
        return NextResponse.json(
            { error: 'Failed to create section' },
            { status: 500 }
        );
    }
}
