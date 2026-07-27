import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// GET - Fetch org AI settings for the current user
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Get user with organization
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: { organization: true }
        })

        if (!user?.organizationId) {
            return NextResponse.json({ error: 'No organization found' }, { status: 404 })
        }

        // Get or create organization settings
        let orgSettings = await prisma.organizationSettings.findUnique({
            where: { organizationId: user.organizationId }
        })

        // If no settings exist, return defaults
        if (!orgSettings) {
            return NextResponse.json({
                defaultAutoOptimize: true,
                defaultModel: null,
                defaultProvider: null,
                allowedModels: [],
                preferredProviders: [],
                maxCostPerMessage: null,
            })
        }

        return NextResponse.json({
            defaultAutoOptimize: orgSettings.defaultAutoOptimize,
            defaultModel: orgSettings.defaultModel,
            defaultProvider: orgSettings.defaultProvider,
            allowedModels: orgSettings.allowedModels,
            preferredProviders: orgSettings.preferredProviders,
            maxCostPerMessage: orgSettings.maxCostPerMessage,
        })
    } catch (error) {
        console.error('Error fetching org AI settings:', error)
        return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
    }
}

// PATCH - Update org AI settings (admin only)
export async function PATCH(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Get user with organization
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: { organization: true }
        })

        if (!user?.organizationId) {
            return NextResponse.json({ error: 'No organization found' }, { status: 404 })
        }

        // Check if user is admin
        if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
            return NextResponse.json({ error: 'Only admins can update org settings' }, { status: 403 })
        }

        const body = await request.json()
        const {
            defaultAutoOptimize,
            defaultModel,
            defaultProvider,
            allowedModels,
            preferredProviders,
            maxCostPerMessage,
        } = body

        // Upsert organization settings
        const orgSettings = await prisma.organizationSettings.upsert({
            where: { organizationId: user.organizationId },
            create: {
                organizationId: user.organizationId,
                defaultAutoOptimize: defaultAutoOptimize ?? true,
                defaultModel,
                defaultProvider,
                allowedModels: allowedModels ?? [],
                preferredProviders: preferredProviders ?? [],
                maxCostPerMessage,
            },
            update: {
                ...(defaultAutoOptimize !== undefined && { defaultAutoOptimize }),
                ...(defaultModel !== undefined && { defaultModel }),
                ...(defaultProvider !== undefined && { defaultProvider }),
                ...(allowedModels !== undefined && { allowedModels }),
                ...(preferredProviders !== undefined && { preferredProviders }),
                ...(maxCostPerMessage !== undefined && { maxCostPerMessage }),
            },
        })

        return NextResponse.json({
            success: true,
            settings: {
                defaultAutoOptimize: orgSettings.defaultAutoOptimize,
                defaultModel: orgSettings.defaultModel,
                defaultProvider: orgSettings.defaultProvider,
                allowedModels: orgSettings.allowedModels,
                preferredProviders: orgSettings.preferredProviders,
                maxCostPerMessage: orgSettings.maxCostPerMessage,
            }
        })
    } catch (error) {
        console.error('Error updating org AI settings:', error)
        return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 })
    }
}
