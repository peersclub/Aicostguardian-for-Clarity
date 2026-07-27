// Force dynamic rendering for this route
export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(request: Request) {
  try {
    const { name, password } = await request.json()

    if (!name || !password) {
      return NextResponse.json(
        { success: false, error: 'Name and password are required' },
        { status: 400 }
      )
    }

    // Find the pitch deck access entry
    const pitchDeck = await prisma.pitchDeckAccess.findUnique({
      where: { name: name.toLowerCase() },
    })

    if (!pitchDeck || !pitchDeck.isActive) {
      return NextResponse.json(
        { success: false, error: 'Invalid credentials' },
        { status: 401 }
      )
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, pitchDeck.password)

    if (!isValidPassword) {
      return NextResponse.json(
        { success: false, error: 'Invalid credentials' },
        { status: 401 }
      )
    }

    // Update access count and last accessed time
    await prisma.pitchDeckAccess.update({
      where: { id: pitchDeck.id },
      data: {
        accessCount: pitchDeck.accessCount + 1,
        lastAccessed: new Date(),
      },
    })

    // Generate a simple token (in production, use JWT)
    const token = Buffer.from(`${name}:${Date.now()}`).toString('base64')

    return NextResponse.json({
      success: true,
      token,
      name: pitchDeck.name,
      description: pitchDeck.description,
    })
  } catch (error) {
    console.error('Pitch deck verification error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
