import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🎯 Seeding pitch deck access...')

  // Hash the password
  const password = 'assetworks2024'  // Change this to your desired password
  const hashedPassword = await bcrypt.hash(password, 10)

  // Create or update the pitch deck access entry
  const pitchDeck = await prisma.pitchDeckAccess.upsert({
    where: { name: 'assetworks' },
    update: {
      password: hashedPassword,
      isActive: true,
      description: 'AssetWorks AI-Powered Financial Analytics Platform - Investor Pitch Deck',
    },
    create: {
      name: 'assetworks',
      password: hashedPassword,
      isActive: true,
      description: 'AssetWorks AI-Powered Financial Analytics Platform - Investor Pitch Deck',
      accessCount: 0,
    },
  })

  console.log('✅ Pitch deck access created:')
  console.log('   Name:', pitchDeck.name)
  console.log('   Password:', password)
  console.log('   Description:', pitchDeck.description)
  console.log('')
  console.log('🔐 Use these credentials at /pitch:')
  console.log(`   Name: assetworks`)
  console.log(`   Password: ${password}`)
}

main()
  .catch((e) => {
    console.error('❌ Error seeding pitch deck:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
