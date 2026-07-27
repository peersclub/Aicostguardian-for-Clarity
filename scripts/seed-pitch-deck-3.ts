import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('📊 Setting up AI Cost Guardian Deep Market Intelligence deck access...')

  // Password for the data-heavy investor deck
  const password = 'deepdive2025'  // Password for comprehensive data deck
  const hashedPassword = await bcrypt.hash(password, 12)

  // Create or update the pitch deck access entry for Deep Dive deck
  const pitchDeck = await prisma.pitchDeckAccess.upsert({
    where: { name: 'marketintel' },
    update: {
      password: hashedPassword,
      isActive: true,
      description: 'AI Cost Guardian - Deep Market Intelligence & Data Analysis (Comprehensive Data Deck)',
    },
    create: {
      name: 'marketintel',
      password: hashedPassword,
      isActive: true,
      description: 'AI Cost Guardian - Deep Market Intelligence & Data Analysis (Comprehensive Data Deck)',
      accessCount: 0,
    },
  })

  console.log('✅ Market Intelligence deck access created!')
  console.log('')
  console.log('📈 Access Details:')
  console.log('   Name:', pitchDeck.name)
  console.log('   Password:', password)
  console.log('   Description:', pitchDeck.description)
  console.log('')
  console.log('🔐 Access the deck at: http://localhost:3000/pitch-3')
  console.log('   Company: marketintel')
  console.log('   Password:', password)
  console.log('')
  console.log('📊 This comprehensive deck includes:')
  console.log('   • $215.8B market opportunity analysis')
  console.log('   • Real customer metrics & case studies')
  console.log('   • Interactive data visualizations')
  console.log('   • Financial projections to $150M ARR')
  console.log('   • Unit economics & retention metrics')
  console.log('   • Sales pipeline & traction data')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding pitch deck:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })