/**
 * Test New Email Templates (NEW_TEAM_MEMBER + OPTIMIZATION_RECOMMENDATIONS)
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env.local') })

import { emailTemplatesService } from '../lib/email/email-templates.service'
import prisma from '../lib/prisma'

async function testNewEmailTemplates() {
  const toEmail = process.argv[2] || 'sureshthejosephite@gmail.com'

  console.log('🚀 Testing New Email Templates')
  console.log('━'.repeat(60))
  console.log(`📧 Sending to: ${toEmail}`)
  console.log('━'.repeat(60))
  console.log('')

  const user = await prisma.user.findFirst({ where: { email: toEmail } })
  if (!user) throw new Error('User not found')

  let successCount = 0
  let failCount = 0

  // Helper to wait between emails (rate limiting: 2 req/sec)
  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

  // Test 1: NEW_TEAM_MEMBER
  console.log('📧 1. Sending NEW_TEAM_MEMBER email...')
  try {
    const result1 = await emailTemplatesService.sendNewTeamMember(user.id, {
      newMemberName: 'Sarah Chen',
      newMemberEmail: 'sarah.chen@example.com',
      role: 'Developer',
      invitedBy: 'John Smith',
      joinedAt: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      teamSize: 12
    })
    if (result1.success) {
      console.log('   ✅ NEW_TEAM_MEMBER sent successfully')
      successCount++
    } else {
      console.error('   ❌ Failed:', result1.error)
      failCount++
    }
  } catch (error) {
    console.error('   ❌ Error:', error)
    failCount++
  }

  await delay(1000)

  // Test 2: OPTIMIZATION_RECOMMENDATIONS
  console.log('📧 2. Sending OPTIMIZATION_RECOMMENDATIONS email...')
  try {
    const result2 = await emailTemplatesService.sendOptimizationRecommendations(user.id)
    if (result2.success) {
      console.log('   ✅ OPTIMIZATION_RECOMMENDATIONS sent successfully')
      successCount++
    } else {
      console.error('   ❌ Failed:', result2.error)
      failCount++
    }
  } catch (error) {
    console.error('   ❌ Error:', error)
    failCount++
  }

  console.log('')
  console.log('━'.repeat(60))
  console.log('📊 RESULTS')
  console.log('━'.repeat(60))
  console.log(`✅ Successful: ${successCount}/2`)
  console.log(`❌ Failed: ${failCount}/2`)
  console.log('')

  if (successCount === 2) {
    console.log('🎉 All new email templates tested successfully!')
    console.log('')
    console.log('Check your inbox at:', toEmail)
    console.log('Check Resend dashboard: https://resend.com/emails')
  } else {
    console.log('⚠️  Some emails failed to send. Check errors above.')
  }

  await prisma.$disconnect()
}

testNewEmailTemplates().catch(error => {
  console.error('❌ Test failed:', error)
  process.exit(1)
})
