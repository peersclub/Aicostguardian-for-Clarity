import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/api/with-auth'
import { budgetService } from '@/lib/services/budget.service'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { cacheService } from '@/lib/cache/cache-service'

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const createBudgetSchema = z.object({
  organizationId: z.string(),
  name: z.string().min(1).max(100),
  amount: z.number().positive(),
  period: z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY']),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  alertThreshold: z.number().min(0).max(1).optional(),
  metadata: z.any().optional()
})

export const GET = withAuth<any>(async (request: NextRequest, session: any) => {
  try {

    // Get user's organization
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user?.organizationId) {
      return NextResponse.json(
        { error: 'No organization found' },
        { status: 404 }
      )
    }

    const { searchParams } = new URL(request.url)
    const activeOnly = searchParams.get('activeOnly') !== 'false'

    // Try to get from cache first
    const cacheKey = cacheService.keys.orgBudgets(user.organizationId)
    const cached = await cacheService.get(cacheKey)

    if (cached) {
      console.log('✨ Serving cached budgets (hit rate:', `${cacheService.getStats().hitRate.toFixed(1)}%)`)
      return NextResponse.json(cached)
    }

    const budgets = await budgetService.getOrganizationBudgets(user.organizationId, activeOnly)

    // Cache the result (long TTL - 30 minutes, budgets don't change frequently)
    await cacheService.set(cacheKey, budgets, {
      strategy: 'long',
      tags: ['budgets', `org:${user.organizationId}`]
    })

    return NextResponse.json(budgets)
    
  } catch (error) {
    console.error('Error in GET /api/budgets:', error)
    return NextResponse.json(
      { error: 'Failed to fetch budgets' },
      { status: 500 }
    )
  }
})

export const POST = withAuth<any>(async (request: NextRequest, session: any) => {
  try {
    
    const body = await request.json()
    const validatedData = createBudgetSchema.parse(body)
    
    // Verify user has permission to create budget for this organization
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })
    
    if (!user || user.organizationId !== validatedData.organizationId) {
      return NextResponse.json(
        { error: 'Permission denied' },
        { status: 403 }
      )
    }
    
    // Only ADMINs and MANAGERs can create budgets
    if (user.role !== 'ADMIN' && user.role !== 'MANAGER') {
      return NextResponse.json(
        { error: 'Only administrators and managers can create budgets' },
        { status: 403 }
      )
    }
    
    const budgetInput = {
      ...validatedData,
      startDate: validatedData.startDate ? new Date(validatedData.startDate) : undefined,
      endDate: validatedData.endDate ? new Date(validatedData.endDate) : undefined
    }
    
    const budget = await budgetService.createBudget(budgetInput)

    // Invalidate budget cache for this organization
    await cacheService.invalidatePattern(`org:${validatedData.organizationId}:budgets`)

    return NextResponse.json(budget, { status: 201 })
    
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }
    
    console.error('Error in POST /api/budgets:', error)
    return NextResponse.json(
      { error: 'Failed to create budget' },
      { status: 500 }
    )
  }
})

export const PUT = withAuth<any>(async (request: NextRequest, session: any) => {
  try {
    
    const { searchParams } = new URL(request.url)
    const budgetId = searchParams.get('id')
    
    if (!budgetId) {
      return NextResponse.json(
        { error: 'Budget ID required' },
        { status: 400 }
      )
    }
    
    const body = await request.json()
    
    // Verify user has permission
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })
    
    const budget = await prisma.budget.findUnique({
      where: { id: budgetId }
    })
    
    if (!budget || !user || user.organizationId !== budget.organizationId) {
      return NextResponse.json(
        { error: 'Budget not found or permission denied' },
        { status: 404 }
      )
    }
    
    // Only ADMINs and MANAGERs can update budgets
    if (user.role !== 'ADMIN' && user.role !== 'MANAGER') {
      return NextResponse.json(
        { error: 'Only administrators and managers can update budgets' },
        { status: 403 }
      )
    }
    
    const updatedBudget = await budgetService.updateBudget(budgetId, body)

    // Invalidate budget cache for this organization
    await cacheService.invalidatePattern(`org:${user.organizationId}:budgets`)

    return NextResponse.json(updatedBudget)
    
  } catch (error) {
    console.error('Error in PUT /api/budgets:', error)
    return NextResponse.json(
      { error: 'Failed to update budget' },
      { status: 500 }
    )
  }
})

export const DELETE = withAuth<any>(async (request: NextRequest, session: any) => {
  try {
    
    const { searchParams } = new URL(request.url)
    const budgetId = searchParams.get('id')
    
    if (!budgetId) {
      return NextResponse.json(
        { error: 'Budget ID required' },
        { status: 400 }
      )
    }
    
    // Verify user has permission
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })
    
    const budget = await prisma.budget.findUnique({
      where: { id: budgetId }
    })
    
    if (!budget || !user || user.organizationId !== budget.organizationId) {
      return NextResponse.json(
        { error: 'Budget not found or permission denied' },
        { status: 404 }
      )
    }
    
    // Only ADMINs can delete budgets
    if (user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Only administrators can delete budgets' },
        { status: 403 }
      )
    }
    
    await budgetService.deleteBudget(budgetId)

    // Invalidate budget cache for this organization
    await cacheService.invalidatePattern(`org:${user.organizationId}:budgets`)

    return NextResponse.json({ success: true })
    
  } catch (error) {
    console.error('Error in DELETE /api/budgets:', error)
    return NextResponse.json(
      { error: 'Failed to delete budget' },
      { status: 500 }
    )
  }
})