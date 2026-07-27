import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🔐 Setting up AssetWorks pitch deck access...')

  // Default password: "assetworks2024"
  const password = 'assetworks2024'
  const hashedPassword = await bcrypt.hash(password, 12)

  const pitchDeck = await prisma.pitchDeckAccess.upsert({
    where: { name: 'assetworks' },
    update: {
      password: hashedPassword,
      description: 'AssetWorks AI-Powered Financial Analytics Platform Pitch Deck',
      isActive: true,
    },
    create: {
      name: 'assetworks',
      password: hashedPassword,
      description: 'AssetWorks AI-Powered Financial Analytics Platform Pitch Deck',
      isActive: true,
    },
  })

  console.log('✅ Pitch deck access created successfully!')
  console.log('')
  console.log('📋 Access Details:')
  console.log('  Name:', pitchDeck.name)
  console.log('  Password:', password)
  console.log('  URL: http://localhost:3000/pitch')
  console.log('')
  console.log('⚠️  Remember to change the default password in production!')
}

main()
  .catch((e) => {
    console.error('❌ Error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
