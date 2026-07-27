import { NextRequest, NextResponse } from 'next/server';
import { decode } from 'next-auth/jwt';

export interface TokenPayload {
    sub: string;
    org?: string;
    iss: string;
    aud: string;
    scp: string[];
    iat: number;
    exp: number;
}

export async function validateAccessToken(req: NextRequest): Promise<TokenPayload | null> {
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return null;
    }

    const token = authHeader.split(' ')[1];
    const secret = process.env.NEXTAUTH_SECRET;

    if (!secret) {
        console.error('NEXTAUTH_SECRET is not defined');
        return null;
    }

    try {
        const decoded = await decode({ token, secret });
        if (!decoded) return null;

        // Validate issuer and expiration
        if (decoded.iss !== 'marketplace') return null;

        // Fix lint error: ensure exp is treated as number
        const exp = decoded.exp as number | undefined;
        if (exp && Date.now() / 1000 > exp) return null;

        return decoded as unknown as TokenPayload;
    } catch (error) {
        console.error('Token validation error:', error);
        return null;
    }
}

export function hasScope(token: TokenPayload, requiredScope: string): boolean {
    return token.scp && token.scp.includes(requiredScope);
}

export async function requireScope(req: NextRequest, scope: string) {
    const token = await validateAccessToken(req);

    if (!token) {
        return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }

    if (!hasScope(token, scope)) {
        return NextResponse.json({ error: 'insufficient_scope', required_scope: scope }, { status: 403 });
    }

    return token; // Return token if valid
}
