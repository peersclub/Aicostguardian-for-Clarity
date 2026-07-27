import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const category = searchParams.get('category');
        const search = searchParams.get('search');

        const where: any = {
            userId: session.user.id,
        };

        if (category && category !== 'All') {
            where.category = category;
        }

        if (search) {
            where.OR = [
                { title: { contains: search, mode: 'insensitive' } },
                { content: { contains: search, mode: 'insensitive' } },
                { tags: { has: search } },
            ];
        }

        const templates = await prisma.promptTemplate.findMany({
            where,
            orderBy: {
                createdAt: 'desc',
            },
        });

        return NextResponse.json(templates);
    } catch (error) {
        console.error('Failed to fetch prompt templates:', error);
        return NextResponse.json(
            { error: 'Failed to fetch prompt templates' },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { title, content, category, tags, isPublic } = body;

        if (!title || !content) {
            return NextResponse.json(
                { error: 'Title and content are required' },
                { status: 400 }
            );
        }

        const template = await prisma.promptTemplate.create({
            data: {
                userId: session.user.id,
                title,
                content,
                category: category || 'General',
                tags: tags || [],
                isPublic: isPublic || false,
            },
        });

        return NextResponse.json(template);
    } catch (error) {
        console.error('Failed to create prompt template:', error);
        return NextResponse.json(
            { error: 'Failed to create prompt template' },
            { status: 500 }
        );
    }
}
