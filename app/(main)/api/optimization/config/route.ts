import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

// GET: Fetch organization's optimization config
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions) as any;
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get user's organization
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { organizationId: true }
        });

        if (!user?.organizationId) {
            return NextResponse.json({ error: 'Organization not found' }, { status: 404 });
        }

        // Get or create optimization config
        let config = await prisma.optimizationConfig.findUnique({
            where: { organizationId: user.organizationId }
        });

        // If no config exists, create default one
        if (!config) {
            config = await prisma.optimizationConfig.create({
                data: {
                    organizationId: user.organizationId,
                    // All defaults are defined in the schema
                }
            });
        }

        return NextResponse.json({
            success: true,
            data: config
        });

    } catch (error) {
        console.error('Error fetching optimization config:', error);
        return NextResponse.json(
            { error: 'Failed to fetch optimization config' },
            { status: 500 }
        );
    }
}

// PUT: Update organization's optimization config
export async function PUT(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions) as any;
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get user's organization and check admin permissions
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { organizationId: true, role: true }
        });

        if (!user?.organizationId) {
            return NextResponse.json({ error: 'Organization not found' }, { status: 404 });
        }

        // Check if user has admin permissions
        if (!['ADMIN', 'SUPER_ADMIN', 'MANAGER'].includes(user.role)) {
            return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
        }

        const body = await request.json();
        const {
            smartRoutingEnabled,
            complexityThreshold,
            preferredCostProvider,
            preferredQualityProvider,
            cachingEnabled,
            cacheTTLSeconds,
            maxCacheSize,
            tokenOptimizationEnabled,
            maxPromptTokens,
            compressResponses,
            preferredProviders,
            blacklistedModels,
            qualityWeight,
            costWeight,
            speedWeight,
            capabilityWeight,
            autoOptimizeEnabled
        } = body;

        // Upsert the config
        const config = await prisma.optimizationConfig.upsert({
            where: { organizationId: user.organizationId },
            update: {
                ...(smartRoutingEnabled !== undefined && { smartRoutingEnabled }),
                ...(complexityThreshold !== undefined && { complexityThreshold }),
                ...(preferredCostProvider !== undefined && { preferredCostProvider }),
                ...(preferredQualityProvider !== undefined && { preferredQualityProvider }),
                ...(cachingEnabled !== undefined && { cachingEnabled }),
                ...(cacheTTLSeconds !== undefined && { cacheTTLSeconds }),
                ...(maxCacheSize !== undefined && { maxCacheSize }),
                ...(tokenOptimizationEnabled !== undefined && { tokenOptimizationEnabled }),
                ...(maxPromptTokens !== undefined && { maxPromptTokens }),
                ...(compressResponses !== undefined && { compressResponses }),
                ...(preferredProviders !== undefined && { preferredProviders }),
                ...(blacklistedModels !== undefined && { blacklistedModels }),
                ...(qualityWeight !== undefined && { qualityWeight }),
                ...(costWeight !== undefined && { costWeight }),
                ...(speedWeight !== undefined && { speedWeight }),
                ...(capabilityWeight !== undefined && { capabilityWeight }),
                ...(autoOptimizeEnabled !== undefined && { autoOptimizeEnabled }),
            },
            create: {
                organizationId: user.organizationId,
                smartRoutingEnabled: smartRoutingEnabled ?? false,
                complexityThreshold: complexityThreshold ?? 50,
                preferredCostProvider,
                preferredQualityProvider,
                cachingEnabled: cachingEnabled ?? false,
                cacheTTLSeconds: cacheTTLSeconds ?? 3600,
                maxCacheSize: maxCacheSize ?? 1000,
                tokenOptimizationEnabled: tokenOptimizationEnabled ?? false,
                maxPromptTokens: maxPromptTokens ?? 4000,
                compressResponses: compressResponses ?? false,
                preferredProviders: preferredProviders ?? [],
                blacklistedModels: blacklistedModels ?? [],
                qualityWeight: qualityWeight ?? 0.4,
                costWeight: costWeight ?? 0.3,
                speedWeight: speedWeight ?? 0.2,
                capabilityWeight: capabilityWeight ?? 0.1,
                autoOptimizeEnabled: autoOptimizeEnabled ?? true,
            }
        });

        return NextResponse.json({
            success: true,
            data: config
        });

    } catch (error) {
        console.error('Error updating optimization config:', error);
        return NextResponse.json(
            { error: 'Failed to update optimization config' },
            { status: 500 }
        );
    }
}
