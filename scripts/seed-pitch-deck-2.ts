import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🎯 Setting up AI Cost Guardian pitch deck access...')

  // Password for the investor deck
  const password = 'investor2025'  // Professional password for investor access
  const hashedPassword = await bcrypt.hash(password, 12)

  // Create or update the pitch deck access entry for AI Cost Guardian
  const pitchDeck = await prisma.pitchDeckAccess.upsert({
    where: { name: 'aicostguardian' },
    update: {
      password: hashedPassword,
      isActive: true,
      description: 'AI Cost Guardian - Seed Round Investor Pitch Deck (Data-Heavy BCG Style)',
    },
    create: {
      name: 'aicostguardian',
      password: hashedPassword,
      isActive: true,
      description: 'AI Cost Guardian - Seed Round Investor Pitch Deck (Data-Heavy BCG Style)',
      accessCount: 0,
    },
  })

  console.log('✅ AI Cost Guardian pitch deck access created!')
  console.log('')
  console.log('📊 Access Details:')
  console.log('   Name:', pitchDeck.name)
  console.log('   Password:', password)
  console.log('   Description:', pitchDeck.description)
  console.log('')
  console.log('🔐 Access the deck at: http://localhost:3000/pitch-2')
  console.log('   Company: aicostguardian')
  console.log('   Password:', password)
  console.log('')
  console.log('📈 This is a data-heavy BCG-style investor deck with:')
  console.log('   • TAM/SAM/SOM market analysis')
  console.log('   • Interactive data visualizations')
  console.log('   • Real company metrics and traction')
  console.log('   • Series A investment details')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding pitch deck:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })