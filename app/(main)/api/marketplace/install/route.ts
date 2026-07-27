import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { z } from 'zod';

const installSchema = z.object({
    integrationId: z.string(),
});

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user || !(session.user as any)?.organizationId) {
            return NextResponse.json({ error: 'Unauthorized or no organization' }, { status: 401 });
        }

        const body = await req.json();
        const { integrationId } = installSchema.parse(body);

        // Check if integration exists
        const integration = await prisma.integration.findUnique({
            where: { id: integrationId }
        });

        if (!integration) {
            return NextResponse.json({ error: 'Integration not found' }, { status: 404 });
        }

        // Check if already installed
        const existingInstall = await prisma.integrationInstall.findUnique({
            where: {
                organizationId_integrationId: {
                    organizationId: (session.user as any).organizationId,
                    integrationId
                }
            }
        });

        if (existingInstall) {
            return NextResponse.json({ message: 'Integration already installed', install: existingInstall });
        }

        // Create install record
        const install = await prisma.integrationInstall.create({
            data: {
                integrationId,
                organizationId: (session.user as any).organizationId,
                installedById: session.user.id,
                // In a real flow, we would have access tokens here
                settings: {},
                isEnabled: true,
            }
        });

        return NextResponse.json({ message: 'Integration installed successfully', install }, { status: 201 });
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: error.errors }, { status: 400 });
        }
        console.error('Error installing integration:', error);
        return NextResponse.json(
            { error: 'Failed to install integration' },
            { status: 500 }
        );
    }
}

export async function DELETE(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user || !(session.user as any)?.organizationId) {
            return NextResponse.json({ error: 'Unauthorized or no organization' }, { status: 401 });
        }

        const body = await req.json();
        const { integrationId } = installSchema.parse(body);

        // Delete install record
        await prisma.integrationInstall.deleteMany({
            where: {
                organizationId: (session.user as any).organizationId,
                integrationId
            }
        });

        return NextResponse.json({ message: 'Integration uninstalled successfully' });
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: error.errors }, { status: 400 });
        }
        console.error('Error uninstalling integration:', error);
        return NextResponse.json(
            { error: 'Failed to uninstall integration' },
            { status: 500 }
        );
    }
}
