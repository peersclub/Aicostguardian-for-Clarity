import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import prisma from '@/lib/prisma';

export async function PUT(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { title, content, category, tags, isFavorite, isPublic, lastUsed } = body;

        // Verify ownership
        const existingTemplate = await prisma.promptTemplate.findUnique({
            where: { id: params.id },
        });

        if (!existingTemplate) {
            return NextResponse.json({ error: 'Template not found' }, { status: 404 });
        }

        if (existingTemplate.userId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const updateData: any = {};
        if (title !== undefined) updateData.title = title;
        if (content !== undefined) updateData.content = content;
        if (category !== undefined) updateData.category = category;
        if (tags !== undefined) updateData.tags = tags;
        if (isFavorite !== undefined) updateData.isFavorite = isFavorite;
        if (isPublic !== undefined) updateData.isPublic = isPublic;
        if (lastUsed) updateData.lastUsedAt = new Date();

        const updatedTemplate = await prisma.promptTemplate.update({
            where: { id: params.id },
            data: updateData,
        });

        return NextResponse.json(updatedTemplate);
    } catch (error) {
        console.error('Failed to update prompt template:', error);
        return NextResponse.json(
            { error: 'Failed to update prompt template' },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify ownership
        const existingTemplate = await prisma.promptTemplate.findUnique({
            where: { id: params.id },
        });

        if (!existingTemplate) {
            return NextResponse.json({ error: 'Template not found' }, { status: 404 });
        }

        if (existingTemplate.userId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        await prisma.promptTemplate.delete({
            where: { id: params.id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Failed to delete prompt template:', error);
        return NextResponse.json(
            { error: 'Failed to delete prompt template' },
            { status: 500 }
        );
    }
}
