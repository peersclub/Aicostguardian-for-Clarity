import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import prisma from '@/lib/prisma';
import { apiKeyService } from '@/lib/core/api-key.service';
import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';

export const dynamic = 'force-dynamic';

/**
 * Diagnostic endpoint to test AI API connectivity
 * GET /api/aioptimise/test-ai
 */
export async function GET(request: NextRequest) {
    const results: Record<string, any> = {
        timestamp: new Date().toISOString(),
        authenticated: false,
        providers: {},
    };

    try {
        // 1. Check authentication
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({
                ...results,
                error: 'Not authenticated'
            }, { status: 401 });
        }
        results.authenticated = true;
        results.userEmail = session.user.email;

        // 2. Get user from database
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            select: { id: true, organizationId: true }
        });

        if (!user) {
            return NextResponse.json({
                ...results,
                error: 'User not found in database'
            }, { status: 404 });
        }
        results.userId = user.id;
        results.organizationId = user.organizationId;

        // 3. Test each provider
        const providers = ['openai', 'claude', 'gemini', 'grok'] as const;

        for (const provider of providers) {
            try {
                console.log(`[Test AI] Checking ${provider}...`);

                const apiKey = await apiKeyService.getApiKey(
                    user.id,
                    provider,
                    user.organizationId || undefined
                );

                if (!apiKey) {
                    results.providers[provider] = {
                        status: 'no_key',
                        message: 'No API key found'
                    };
                    continue;
                }

                results.providers[provider] = {
                    status: 'key_found',
                    keyPrefix: apiKey.substring(0, 10) + '...',
                };

                // 4. Test actual API call (simple, non-streaming)
                if (provider === 'openai') {
                    const openai = new OpenAI({ apiKey });
                    const response = await openai.chat.completions.create({
                        model: 'gpt-4o-mini',
                        messages: [{ role: 'user', content: 'Say "test ok" in 2 words' }],
                        max_tokens: 10,
                    });
                    results.providers[provider].apiTest = 'success';
                    results.providers[provider].response = response.choices[0]?.message?.content;
                } else if (provider === 'claude') {
                    const anthropic = new Anthropic({ apiKey });
                    const response = await anthropic.messages.create({
                        model: 'claude-3-5-sonnet-latest',
                        messages: [{ role: 'user', content: 'Say "test ok" in 2 words' }],
                        max_tokens: 10,
                    });
                    results.providers[provider].apiTest = 'success';
                    results.providers[provider].response = (response.content[0] as any)?.text;
                } else {
                    results.providers[provider].apiTest = 'skipped';
                    results.providers[provider].message = 'Direct test not implemented';
                }

            } catch (providerError: any) {
                console.error(`[Test AI] ${provider} error:`, providerError);
                results.providers[provider] = {
                    status: 'error',
                    error: providerError.message,
                    errorType: providerError.name,
                    errorStatus: providerError.status,
                };
            }
        }

        return NextResponse.json(results);

    } catch (error: any) {
        console.error('[Test AI] General error:', error);
        return NextResponse.json({
            ...results,
            error: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
        }, { status: 500 });
    }
}
