// Force dynamic rendering for this route
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'

const prisma = new PrismaClient()

// Setup endpoint to create pitch deck access (admin only)
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions) as any

    // Only allow super admins to create pitch deck access
    if (!session?.user?.isSuperAdmin) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const { name, password, description } = await request.json()

    if (!name || !password) {
      return NextResponse.json(
        { success: false, error: 'Name and password are required' },
        { status: 400 }
      )
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create or update pitch deck access
    const pitchDeck = await prisma.pitchDeckAccess.upsert({
      where: { name: name.toLowerCase() },
      update: {
        password: hashedPassword,
        description,
        isActive: true,
      },
      create: {
        name: name.toLowerCase(),
        password: hashedPassword,
        description,
        isActive: true,
      },
    })

    return NextResponse.json({
      success: true,
      pitchDeck: {
        id: pitchDeck.id,
        name: pitchDeck.name,
        description: pitchDeck.description,
      },
    })
  } catch (error) {
    console.error('Pitch deck setup error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
