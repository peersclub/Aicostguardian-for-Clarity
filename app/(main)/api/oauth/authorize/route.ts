import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { z } from 'zod';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

const authorizeSchema = z.object({
    client_id: z.string(),
    redirect_uri: z.string().url(),
    response_type: z.literal('code'),
    state: z.string().optional(),
    scope: z.string().optional(),
});

export async function GET(req: NextRequest) {
    const session = await getServerSession(authOptions);
    const searchParams = req.nextUrl.searchParams;

    // Validate parameters
    const params = {
        client_id: searchParams.get('client_id'),
        redirect_uri: searchParams.get('redirect_uri'),
        response_type: searchParams.get('response_type'),
        state: searchParams.get('state'),
        scope: searchParams.get('scope'),
    };

    const validation = authorizeSchema.safeParse(params);

    if (!validation.success) {
        return NextResponse.json(
            { error: 'invalid_request', details: validation.error.flatten() },
            { status: 400 }
        );
    }

    const { client_id, redirect_uri, state } = validation.data;

    // Check if user is authenticated
    if (!session?.user?.id) {
        // Redirect to login with callback to this URL
        const loginUrl = new URL('/auth/signin', req.url);
        loginUrl.searchParams.set('callbackUrl', req.url);
        return NextResponse.redirect(loginUrl);
    }

    // Verify client and redirect URI
    const integration = await prisma.integration.findUnique({
        where: { clientId: client_id },
    });

    if (!integration) {
        return NextResponse.json({ error: 'invalid_client' }, { status: 400 });
    }

    // In a real app, we would strictly validate the redirect_uri against a whitelist
    // For this MVP, we'll check if it's in the allowed list if one exists, otherwise allow it (for dev)
    if (integration.redirectUris && integration.redirectUris.length > 0) {
        if (!integration.redirectUris.includes(redirect_uri)) {
            return NextResponse.json({ error: 'invalid_redirect_uri' }, { status: 400 });
        }
    }

    // Redirect to consent screen
    const consentUrl = new URL('/oauth/authorize', req.url);
    consentUrl.searchParams.set('client_id', client_id);
    consentUrl.searchParams.set('redirect_uri', redirect_uri);
    if (state) consentUrl.searchParams.set('state', state);
    if (validation.data.scope) consentUrl.searchParams.set('scope', validation.data.scope);

    return NextResponse.redirect(consentUrl);
}
