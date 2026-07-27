import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { sendWebhook } from '@/lib/webhooks/dispatcher';
import crypto from 'crypto';

export async function POST(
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
        });

        if (!integration) {
            return NextResponse.json({ error: 'Integration not found' }, { status: 404 });
        }

        if (integration.developerId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const body = await req.json();
        const { action } = body;

        if (action === 'regenerate_secret') {
            const newSecret = `whsec_${crypto.randomBytes(24).toString('hex')}`;

            await prisma.integration.update({
                where: { id: params.id },
                data: { webhookSecret: newSecret },
            });

            return NextResponse.json({ secret: newSecret });
        }

        if (action === 'test_event') {
            if (!integration.webhookUrl) {
                return NextResponse.json({ error: 'No webhook URL configured' }, { status: 400 });
            }

            const payload = {
                event: 'ping',
                timestamp: new Date().toISOString(),
                message: 'This is a test event from AI Cost Guardian.',
            };

            const result = await sendWebhook({
                integrationId: integration.id,
                url: integration.webhookUrl,
                secret: integration.webhookSecret,
                event: 'ping',
                payload,
            });

            return NextResponse.json(result);
        }

        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });

    } catch (error: any) {
        console.error('Webhook API error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
