import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import { apiKeyService, type Provider } from '@/lib/core/api-key.service'
import { userService } from '@/lib/core/user.service'

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * GET /api/api-keys - Get all API keys for the current user
 */
export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('[GET /api/api-keys] Session email:', session.user.email)

    // Ensure user exists with organization
    const user = await userService.ensureUser({
      email: session.user.email,
      name: session.user.name,
      image: session.user.image
    })

    console.log('[GET /api/api-keys] User ID:', user.id, 'Org ID:', user.organizationId)

    // Get all API keys for the user
    const keys = await apiKeyService.getApiKeys(user.id, user.organizationId || undefined)

    console.log('[GET /api/api-keys] Found', keys.length, 'keys for user')

    // Return keys with masked values, matching the frontend's expected shape
    const maskedKeys = keys.map(key => ({
      id: key.id,
      provider: key.provider,
      type: 'STANDARD' as const, // Database doesn't have type column yet
      isActive: key.isActive,
      lastUsed: key.lastUsed,
      lastTested: key.lastTested,
      createdAt: key.createdAt,
      encryptedKey: '••••••••••••' + (key.encryptedKey ? '••••' : ''), // Masked for display
      metadata: null // Database doesn't have metadata column yet
    }))

    return NextResponse.json({ keys: maskedKeys })
  } catch (error: any) {
    console.error('Error fetching API keys:', error)
    return NextResponse.json(
      { error: 'Failed to fetch API keys' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/api-keys - Save or update an API key
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { provider, key } = body

    if (!provider || !key) {
      return NextResponse.json(
        { error: 'Provider and key are required' },
        { status: 400 }
      )
    }

    // Validate provider
    const validProviders: Provider[] = ['openai', 'claude', 'gemini', 'grok', 'perplexity', 'cohere', 'mistral']
    if (!validProviders.includes(provider as Provider)) {
      return NextResponse.json(
        { error: 'Invalid provider' },
        { status: 400 }
      )
    }

    // Ensure user exists with organization
    const user = await userService.ensureUser({
      email: session.user.email,
      name: session.user.name,
      image: session.user.image
    })

    // Validate the API key with the provider
    const validation = await apiKeyService.validateApiKey(provider as Provider, key)
    if (!validation.isValid) {
      return NextResponse.json(
        { error: validation.error || 'Invalid API key' },
        { status: 400 }
      )
    }

    // Save the API key
    const savedKey = await apiKeyService.saveApiKey({
      provider: provider as Provider,
      key,
      userId: user.id,
      organizationId: user.organizationId!
    })

    return NextResponse.json({
      success: true,
      message: 'API key saved successfully',
      model: validation.model
    })
  } catch (error: any) {
    console.error('Error saving API key:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to save API key' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/api-keys - Delete an API key by ID
 */
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const provider = searchParams.get('provider') // Keep backward compatibility

    if (!id && !provider) {
      return NextResponse.json(
        { error: 'Either id or provider is required' },
        { status: 400 }
      )
    }

    // Ensure user exists with organization
    const user = await userService.ensureUser({
      email: session.user.email,
      name: session.user.name,
      image: session.user.image
    })

    console.log('[DELETE /api/api-keys] Deleting key for user:', user.id, 'KeyID:', id, 'Provider:', provider)

    let deleted: boolean = false

    if (id) {
      // Delete by ID (new preferred method)
      deleted = await apiKeyService.deleteApiKeyById(id, user.id)
      console.log('[DELETE /api/api-keys] Delete by ID result:', deleted)
    } else if (provider) {
      // Delete by provider (backward compatibility)
      deleted = await apiKeyService.deleteApiKey(
        user.id,
        provider as Provider,
        user.organizationId || undefined
      )
      console.log('[DELETE /api/api-keys] Delete by Provider result:', deleted)
    }

    if (!deleted) {
      console.error('[DELETE /api/api-keys] Failed to delete key. User:', user.id, 'Key:', id || provider)
      return NextResponse.json(
        { error: `API key not found. User: ${user.id}, Key: ${id || provider}` },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'API key deleted successfully'
    })
  } catch (error: any) {
    console.error('Error deleting API key:', error)
    return NextResponse.json(
      { error: 'Failed to delete API key' },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/api-keys - Test an API key
 */
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { provider, id } = body

    if (!provider && !id) {
      return NextResponse.json(
        { error: 'Either provider or id is required' },
        { status: 400 }
      )
    }

    // Ensure user exists with organization
    const user = await userService.ensureUser({
      email: session.user.email,
      name: session.user.name,
      image: session.user.image
    })

    let apiKey: string | null = null
    let actualProvider: string = provider

    if (id) {
      // Get API key by ID and retrieve the provider
      const keyData = await apiKeyService.getApiKeyById(id, user.id)
      if (!keyData) {
        return NextResponse.json(
          { error: 'API key not found' },
          { status: 404 }
        )
      }
      apiKey = keyData.key
      actualProvider = keyData.provider
    } else {
      // Get API key by provider (backward compatibility)
      apiKey = await apiKeyService.getApiKey(
        user.id,
        provider as Provider,
        user.organizationId || undefined
      )
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key not found' },
        { status: 404 }
      )
    }

    // Test the API key
    const validation = await apiKeyService.validateApiKey(actualProvider as Provider, apiKey)

    // Update last tested timestamp
    if (id) {
      await apiKeyService.updateLastTested(id)
    }

    return NextResponse.json({
      success: validation.isValid,
      isValid: validation.isValid,
      error: validation.error,
      model: validation.model,
      provider: actualProvider
    })
  } catch (error: any) {
    console.error('Error testing API key:', error)
    return NextResponse.json(
      { error: 'Failed to test API key' },
      { status: 500 }
    )
  }
}