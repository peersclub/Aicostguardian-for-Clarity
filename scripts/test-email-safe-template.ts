/**
 * Test Email-Safe Template (V2)
 * Shows the difference between the old CSS version and new email-safe version
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env.local') })

import { emailTemplatesServiceV2 } from '../lib/email/email-templates-v2.service'
import prisma from '../lib/prisma'

async function testEmailSafeTemplate() {
  const toEmail = process.argv[2] || 'sureshthejosephite@gmail.com'

  console.log('🚀 Testing Email-Safe Template (V2)')
  console.log('━'.repeat(60))
  console.log(`📧 Sending to: ${toEmail}`)
  console.log('━'.repeat(60))
  console.log('')

  const user = await prisma.user.findFirst({ where: { email: toEmail } })
  if (!user) throw new Error('User not found')

  console.log('📧 Sending Email-Safe Cost Threshold Warning...')
  const result = await emailTemplatesServiceV2.sendCostThresholdWarning(user.id, {
    currentCost: 425.50,
    threshold: 500,
    percentage: 85,
    provider: 'OpenAI',
    timeframe: 'This month'
  })

  if (result.success) {
    console.log('✅ Email sent successfully!')
    console.log('')
    console.log('━'.repeat(60))
    console.log('📬 KEY DIFFERENCES IN NEW VERSION:')
    console.log('━'.repeat(60))
    console.log('✅ Uses TABLE-based layout (works in all email clients)')
    console.log('✅ Solid dark colors (#0f172a, #1e293b) - no transparency')
    console.log('✅ Proper indigo→purple gradient (#667eea → #764ba2)')
    console.log('✅ Email-safe inline styles only')
    console.log('✅ Matches your product design system')
    console.log('━'.repeat(60))
    console.log('')
    console.log('Check your inbox - this should look like your dashboard!')
  } else {
    console.error('❌ Failed:', result.error)
  }

  await prisma.$disconnect()
}

testEmailSafeTemplate().catch(error => {
  console.error('❌ Test failed:', error)
  process.exit(1)
})
