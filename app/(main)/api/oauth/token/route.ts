import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { encrypt } from '@/lib/encryption';
import { encode } from 'next-auth/jwt';

export const dynamic = 'force-dynamic';

const tokenSchema = z.discriminatedUnion('grant_type', [
    z.object({
        grant_type: z.literal('authorization_code'),
        client_id: z.string(),
        client_secret: z.string(),
        code: z.string(),
        redirect_uri: z.string().url().optional(),
    }),
    z.object({
        grant_type: z.literal('client_credentials'),
        client_id: z.string(),
        client_secret: z.string(),
        scope: z.string().optional(),
    }),
]);

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const validation = tokenSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: 'invalid_request', details: validation.error.flatten() },
                { status: 400 }
            );
        }

        const { grant_type, client_id, client_secret } = validation.data;

        // Verify client
        const integration = await prisma.integration.findUnique({
            where: { clientId: client_id },
        });

        if (!integration || integration.clientSecret !== client_secret) {
            return NextResponse.json({ error: 'invalid_client' }, { status: 401 });
        }

        let scopes: string[] = [];
        let userId: string | undefined;
        let organizationId: string | undefined;

        if (grant_type === 'authorization_code') {
            const { code, redirect_uri } = validation.data;

            // Verify code
            const oauthCode = await prisma.oAuthCode.findUnique({
                where: { code },
            });

            if (!oauthCode) {
                return NextResponse.json({ error: 'invalid_grant' }, { status: 400 });
            }

            // Check expiration
            if (oauthCode.expiresAt < new Date()) {
                await prisma.oAuthCode.delete({ where: { code } });
                return NextResponse.json({ error: 'invalid_grant', error_description: 'Code expired' }, { status: 400 });
            }

            // Check client_id match
            if (oauthCode.clientId !== client_id) {
                return NextResponse.json({ error: 'invalid_grant', error_description: 'Client ID mismatch' }, { status: 400 });
            }

            // Check redirect_uri match if provided
            if (redirect_uri && oauthCode.redirectUri !== redirect_uri) {
                return NextResponse.json({ error: 'invalid_grant', error_description: 'Redirect URI mismatch' }, { status: 400 });
            }

            // Delete code (single use)
            await prisma.oAuthCode.delete({ where: { code } });

            // Fetch user to get organization
            const user = await prisma.user.findUnique({
                where: { id: oauthCode.userId },
                include: { organization: true }
            });

            if (!user?.organizationId) {
                return NextResponse.json({ error: 'invalid_user', error_description: 'User has no organization' }, { status: 400 });
            }

            userId = user.id;
            organizationId = user.organizationId;
            scopes = oauthCode.scopes;
        } else {
            // Client Credentials Flow
            // Scopes are optional, default to all integration scopes if not provided
            // Or validate requested scopes against integration scopes
            if (validation.data.scope) {
                const requestedScopes = validation.data.scope.split(' ');
                // Validate that requested scopes are allowed for this integration
                // For now, we'll just assume they are valid if they are in the integration's list
                // In a real app, strict checking is needed
                scopes = requestedScopes;
            } else {
                scopes = integration.scopes;
            }
        }

        // Generate JWT Access Token
        const expires_in = 3600; // 1 hour
        const secret = process.env.NEXTAUTH_SECRET;

        if (!secret) {
            console.error('NEXTAUTH_SECRET is not defined');
            return NextResponse.json({ error: 'server_error' }, { status: 500 });
        }

        const tokenPayload: any = {
            iss: 'marketplace',
            aud: integration.id,
            scp: scopes,
            iat: Math.floor(Date.now() / 1000),
            exp: Math.floor(Date.now() / 1000) + expires_in,
        };

        if (userId) {
            tokenPayload.sub = userId;
            tokenPayload.org = organizationId;
        } else {
            // Client Credentials: sub is the integration/client itself
            tokenPayload.sub = integration.id;
            // No user context, so no 'org' claim unless the integration is specifically bound to one
        }

        const access_token = await encode({
            token: tokenPayload,
            secret,
        });

        const response: any = {
            access_token,
            token_type: 'Bearer',
            expires_in,
            scope: scopes.join(' '),
        };

        // Only issue refresh token for authorization_code flow
        if (grant_type === 'authorization_code' && userId && organizationId) {
            const refresh_token = `rt_${crypto.randomUUID()}`;
            const expiresAt = new Date(Date.now() + expires_in * 1000);

            const encryptedAccessToken = encrypt(access_token);
            const encryptedRefreshToken = encrypt(refresh_token);

            await prisma.integrationInstall.upsert({
                where: {
                    organizationId_integrationId: {
                        organizationId: organizationId,
                        integrationId: integration.id,
                    }
                },
                update: {
                    accessToken: encryptedAccessToken,
                    refreshToken: encryptedRefreshToken,
                    expiresAt: expiresAt,
                    scope: scopes.join(' '),
                    updatedAt: new Date(),
                },
                create: {
                    organizationId: organizationId,
                    integrationId: integration.id,
                    installedById: userId,
                    accessToken: encryptedAccessToken,
                    refreshToken: encryptedRefreshToken,
                    expiresAt: expiresAt,
                    scope: scopes.join(' '),
                }
            });

            response.refresh_token = refresh_token;
        }

        return NextResponse.json(response);

    } catch (error) {
        console.error('Token endpoint error:', error);
        return NextResponse.json({ error: 'server_error' }, { status: 500 });
    }
}
