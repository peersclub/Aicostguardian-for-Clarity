import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const formData = await req.formData();
        const clientId = formData.get('client_id') as string;
        const redirectUri = formData.get('redirect_uri') as string;
        const state = formData.get('state') as string;
        const decision = formData.get('decision') as string;
        const scopeParam = formData.get('scope') as string;

        if (!clientId || !redirectUri || !decision) {
            return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
        }

        // Handle Denial
        if (decision === 'deny') {
            const errorUrl = new URL(redirectUri);
            errorUrl.searchParams.set('error', 'access_denied');
            if (state) errorUrl.searchParams.set('state', state);
            return NextResponse.redirect(errorUrl);
        }

        // Handle Approval
        if (decision === 'allow') {
            const integration = await prisma.integration.findUnique({
                where: { clientId },
            });

            if (!integration) {
                return NextResponse.json({ error: 'Invalid client_id' }, { status: 400 });
            }

            // Generate Authorization Code
            const code = crypto.randomBytes(32).toString('hex');
            const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

            // Store code with scopes
            await prisma.oAuthCode.create({
                data: {
                    code,
                    clientId,
                    userId: session.user.id,
                    redirectUri,
                    expiresAt,
                    scopes: scopeParam ? scopeParam.split(' ') : [],
                },
            });

            // Redirect to callback
            const successUrl = new URL(redirectUri);
            successUrl.searchParams.set('code', code);
            if (state) successUrl.searchParams.set('state', state);

            return NextResponse.redirect(successUrl);
        }

        return NextResponse.json({ error: 'Invalid decision' }, { status: 400 });

    } catch (error) {
        console.error('OAuth Decision Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
