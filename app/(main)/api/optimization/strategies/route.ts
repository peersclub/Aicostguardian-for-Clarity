import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-config';
import { prisma } from '@/lib/prisma';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

// GET: Fetch all optimization strategies for organization
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions) as any;
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { organizationId: true }
        });

        if (!user?.organizationId) {
            return NextResponse.json({ error: 'Organization not found' }, { status: 404 });
        }

        const strategies = await prisma.optimizationStrategy.findMany({
            where: { organizationId: user.organizationId },
            orderBy: { createdAt: 'desc' }
        });

        return NextResponse.json({
            success: true,
            data: strategies
        });

    } catch (error) {
        console.error('Error fetching optimization strategies:', error);
        return NextResponse.json(
            { error: 'Failed to fetch optimization strategies' },
            { status: 500 }
        );
    }
}

// POST: Implement/toggle a strategy
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions) as any;
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { organizationId: true, role: true, id: true }
        });

        if (!user?.organizationId) {
            return NextResponse.json({ error: 'Organization not found' }, { status: 404 });
        }

        // Check admin permissions
        if (!['ADMIN', 'SUPER_ADMIN', 'MANAGER'].includes(user.role)) {
            return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
        }

        const body = await request.json();
        const { strategyType, name, description, enabled, config, estimatedSavings } = body;

        if (!strategyType || !name) {
            return NextResponse.json({ error: 'strategyType and name are required' }, { status: 400 });
        }

        // Upsert the strategy
        const strategy = await prisma.optimizationStrategy.upsert({
            where: {
                organizationId_strategyType: {
                    organizationId: user.organizationId,
                    strategyType
                }
            },
            update: {
                name,
                description,
                isEnabled: enabled ?? false,
                implementedAt: enabled ? new Date() : null,
                implementedBy: enabled ? user.id : null,
                config,
                estimatedSavings
            },
            create: {
                organizationId: user.organizationId,
                strategyType,
                name,
                description,
                isEnabled: enabled ?? false,
                implementedAt: enabled ? new Date() : null,
                implementedBy: enabled ? user.id : null,
                config,
                estimatedSavings
            }
        });

        // If enabling smart routing, also update the optimization config
        if (strategyType === 'smart_routing' && enabled) {
            await prisma.optimizationConfig.upsert({
                where: { organizationId: user.organizationId },
                update: { smartRoutingEnabled: true },
                create: {
                    organizationId: user.organizationId,
                    smartRoutingEnabled: true
                }
            });
        }

        // If enabling caching, update config
        if (strategyType === 'caching' && enabled) {
            await prisma.optimizationConfig.upsert({
                where: { organizationId: user.organizationId },
                update: { cachingEnabled: true },
                create: {
                    organizationId: user.organizationId,
                    cachingEnabled: true
                }
            });
        }

        // If enabling token optimization, update config
        if (strategyType === 'token_optimization' && enabled) {
            await prisma.optimizationConfig.upsert({
                where: { organizationId: user.organizationId },
                update: { tokenOptimizationEnabled: true },
                create: {
                    organizationId: user.organizationId,
                    tokenOptimizationEnabled: true
                }
            });
        }

        return NextResponse.json({
            success: true,
            data: strategy,
            message: enabled ? 'Strategy implemented successfully' : 'Strategy disabled'
        });

    } catch (error) {
        console.error('Error implementing optimization strategy:', error);
        return NextResponse.json(
            { error: 'Failed to implement optimization strategy' },
            { status: 500 }
        );
    }
}
