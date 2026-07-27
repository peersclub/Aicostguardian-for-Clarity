/**
 * Test All Email Templates
 * Sends all 21 email templates to a test email address with sample data
 *
 * Usage: npx tsx scripts/test-all-email-templates.ts <email@example.com>
 */

// Load environment variables from .env.local FIRST
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env.local') })

import { emailTemplatesService } from '../lib/email/email-templates.service'
import prisma from '../lib/prisma'

// Rate limiting helper (2 requests/second for Resend)
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

async function testAllEmailTemplates() {
  const toEmail = process.argv[2]

  if (!toEmail) {
    console.error('❌ Please provide a recipient email address')
    console.error('Usage: npx tsx scripts/test-all-email-templates.ts <your-email@example.com>')
    process.exit(1)
  }

  console.log('🚀 Testing All Email Templates')
  console.log('━'.repeat(60))
  console.log(`📧 Sending to: ${toEmail}`)
  console.log(`⏱️  Rate Limit: 2 emails/second (1 second delay between emails)`)
  console.log('━'.repeat(60))
  console.log('')

  // Get or create a test user
  let testUser = await prisma.user.findFirst({
    where: { email: toEmail }
  })

  if (!testUser) {
    console.log('👤 Creating test user...')
    testUser = await prisma.user.create({
      data: {
        email: toEmail,
        name: 'Test User',
        emailVerified: new Date(),
      }
    })
    console.log('✅ Test user created\n')
  }

  const userId = testUser.id
  let successCount = 0
  let failCount = 0

  // ========================================
  // COST ALERTS (5 templates)
  // ========================================
  console.log('\n📊 COST ALERTS (5 templates)')
  console.log('─'.repeat(60))

  // 1. Cost Threshold Warning
  try {
    console.log('1️⃣  Sending Cost Threshold Warning...')
    const result = await emailTemplatesService.sendCostThresholdWarning(userId, {
      currentCost: 425.50,
      threshold: 500,
      percentage: 85,
      provider: 'OpenAI',
      timeframe: 'This month'
    })
    if (result.success) {
      console.log('   ✅ Sent successfully')
      successCount++
    } else {
      console.error('   ❌ Failed:', result.error)
      failCount++
    }
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }
  await delay(1000)

  // 2. Cost Threshold Critical
  try {
    console.log('2️⃣  Sending Cost Threshold Critical...')
    await emailTemplatesService.sendCostThresholdCritical(userId, {
      currentCost: 485.75,
      threshold: 500,
      percentage: 97,
      provider: 'Anthropic',
      timeframe: 'This month'
    })
    console.log('   ✅ Sent successfully')
    successCount++
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }
  await delay(1000)

  // 3. Cost Threshold Exceeded
  try {
    console.log('3️⃣  Sending Cost Threshold Exceeded...')
    await emailTemplatesService.sendCostThresholdExceeded(userId, {
      currentCost: 567.80,
      threshold: 500,
      overage: 67.80,
      provider: 'Google Gemini',
      timeframe: 'This month'
    })
    console.log('   ✅ Sent successfully')
    successCount++
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }
  await delay(1000)

  // 4. Daily Cost Spike
  try {
    console.log('4️⃣  Sending Daily Cost Spike...')
    await emailTemplatesService.sendDailyCostSpike(userId, {
      todayCost: 125.30,
      yesterdayCost: 45.20,
      increasePercent: 177,
      topProvider: 'OpenAI',
      topModel: 'gpt-4-turbo'
    })
    console.log('   ✅ Sent successfully')
    successCount++
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }
  await delay(1000)

  // 5. Unusual Spending Pattern
  try {
    console.log('5️⃣  Sending Unusual Spending Pattern...')
    await emailTemplatesService.sendUnusualSpendingPattern(userId, {
      anomalyType: 'Spike in API Calls',
      detectedCost: 230.45,
      expectedCost: 75.20,
      increasePercent: 206,
      provider: 'Anthropic',
      model: 'claude-3-opus',
      timeWindow: 'Last 6 hours'
    })
    console.log('   ✅ Sent successfully')
    successCount++
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }
  await delay(1000)

  // ========================================
  // USAGE ALERTS (5 templates)
  // ========================================
  console.log('\n⚡ USAGE ALERTS (5 templates)')
  console.log('─'.repeat(60))

  // 6. API Rate Limit Warning
  try {
    console.log('6️⃣  Sending API Rate Limit Warning...')
    await emailTemplatesService.sendApiRateLimitWarning(userId, {
      provider: 'OpenAI',
      currentRate: 4200,
      limit: 5000,
      percentUsed: 84,
      resetTime: 'in 45 minutes'
    })
    console.log('   ✅ Sent successfully')
    successCount++
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }
  await delay(1000)

  // 7. API Rate Limit Exceeded
  try {
    console.log('7️⃣  Sending API Rate Limit Exceeded...')
    await emailTemplatesService.sendApiRateLimitExceeded(userId, {
      provider: 'Anthropic',
      requestsBlocked: 127,
      resetTime: '2:30 PM EST',
      duration: '30 minutes'
    })
    console.log('   ✅ Sent successfully')
    successCount++
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }
  await delay(1000)

  // 8. Usage Quota Warning
  try {
    console.log('8️⃣  Sending Usage Quota Warning...')
    await emailTemplatesService.sendUsageQuotaWarning(userId, {
      quotaType: 'API Requests',
      currentUsage: 42500,
      quotaLimit: 50000,
      percentUsed: 85,
      resetDate: 'December 1, 2025'
    })
    console.log('   ✅ Sent successfully')
    successCount++
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }
  await delay(1000)

  // 9. Usage Quota Exceeded
  try {
    console.log('9️⃣  Sending Usage Quota Exceeded...')
    await emailTemplatesService.sendUsageQuotaExceeded(userId, {
      quotaType: 'Tokens',
      usage: 11250000,
      limit: 10000000,
      overage: 1250000,
      resetDate: 'December 1, 2025'
    })
    console.log('   ✅ Sent successfully')
    successCount++
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }
  await delay(1000)

  // 10. Model Deprecation
  try {
    console.log('🔟 Sending Model Deprecation...')
    await emailTemplatesService.sendModelDeprecation(userId, {
      provider: 'OpenAI',
      deprecatedModel: 'gpt-3.5-turbo-0301',
      recommendedModel: 'gpt-3.5-turbo',
      deprecationDate: 'January 15, 2026',
      daysUntilDeprecation: 45
    })
    console.log('   ✅ Sent successfully')
    successCount++
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }
  await delay(1000)

  // ========================================
  // SYSTEM EVENTS (6 templates)
  // ========================================
  console.log('\n🔧 SYSTEM EVENTS (6 templates)')
  console.log('─'.repeat(60))

  // 11. API Key Expiring
  try {
    console.log('1️⃣1️⃣ Sending API Key Expiring...')
    await emailTemplatesService.sendApiKeyExpiring(userId, {
      provider: 'OpenAI',
      keyName: 'Production API Key',
      daysUntilExpiry: 7,
      expiryDate: 'November 27, 2025'
    })
    console.log('   ✅ Sent successfully')
    successCount++
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }
  await delay(1000)

  // 12. API Key Expired
  try {
    console.log('1️⃣2️⃣ Sending API Key Expired...')
    await emailTemplatesService.sendApiKeyExpired(userId, {
      provider: 'Anthropic',
      keyName: 'Development Key',
      expiredDate: 'November 18, 2025',
      affectedServices: ['AIOptimise Chat', 'Usage Tracking', 'Cost Analytics']
    })
    console.log('   ✅ Sent successfully')
    successCount++
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }
  await delay(1000)

  // 13. Provider Outage
  try {
    console.log('1️⃣3️⃣ Sending Provider Outage...')
    await emailTemplatesService.sendProviderOutage(userId, {
      provider: 'OpenAI',
      outageType: 'partial',
      affectedRegions: ['US-East', 'EU-West'],
      estimatedResolution: '2:00 PM EST',
      statusPageUrl: 'https://status.openai.com'
    })
    console.log('   ✅ Sent successfully')
    successCount++
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }
  await delay(1000)

  // 14. Integration Failure
  try {
    console.log('1️⃣4️⃣ Sending Integration Failure...')
    await emailTemplatesService.sendIntegrationFailure(userId, {
      integrationType: 'Slack Notifications',
      errorMessage: 'Authentication failed: Invalid webhook URL or expired token',
      failureCount: 5,
      lastFailure: '10 minutes ago',
      troubleshootingUrl: process.env.NEXT_PUBLIC_APP_URL + '/settings/integrations/slack'
    })
    console.log('   ✅ Sent successfully')
    successCount++
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }
  await delay(1000)

  // 15. Payment Failed
  try {
    console.log('1️⃣5️⃣ Sending Payment Failed...')
    await emailTemplatesService.sendPaymentFailed(userId, {
      amount: 49.99,
      lastFourDigits: '4242',
      failureReason: 'Card declined - insufficient funds',
      retryDate: 'November 23, 2025',
      invoiceUrl: process.env.NEXT_PUBLIC_APP_URL + '/billing/invoices/inv_123'
    })
    console.log('   ✅ Sent successfully')
    successCount++
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }
  await delay(1000)

  // 16. Subscription Expiring
  try {
    console.log('1️⃣6️⃣ Sending Subscription Expiring...')
    await emailTemplatesService.sendSubscriptionExpiring(userId, {
      planName: 'Pro Plan',
      expiryDate: 'November 30, 2025',
      daysUntilExpiry: 10,
      renewalAmount: 49.99,
      features: [
        'Unlimited API tracking',
        'Advanced analytics',
        'Team collaboration (up to 10 members)',
        'Priority support',
        'Custom integrations'
      ]
    })
    console.log('   ✅ Sent successfully')
    successCount++
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }
  await delay(1000)

  // ========================================
  // TEAM EVENTS (3 templates)
  // ========================================
  console.log('\n👥 TEAM EVENTS (3 templates)')
  console.log('─'.repeat(60))

  // 17. Team Invitation
  try {
    console.log('1️⃣7️⃣ Sending Team Invitation...')
    await emailTemplatesService.sendTeamInvitation(toEmail, {
      inviterName: 'John Smith',
      organizationName: 'Acme Corporation',
      role: 'Developer',
      inviteUrl: process.env.NEXT_PUBLIC_APP_URL + '/invite/accept?token=abc123',
      expiresIn: '7 days'
    })
    console.log('   ✅ Sent successfully')
    successCount++
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }
  await delay(1000)

  // 18. Member Exceeded Limit
  try {
    console.log('1️⃣8️⃣ Sending Member Exceeded Limit...')
    await emailTemplatesService.sendMemberExceededLimit(userId, {
      memberName: 'Jane Doe',
      memberEmail: 'jane@example.com',
      limitType: 'API Cost',
      limit: 100,
      usage: 145,
      timeframe: 'This week'
    })
    console.log('   ✅ Sent successfully')
    successCount++
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }
  await delay(1000)

  // 19. Suspicious Activity
  try {
    console.log('1️⃣9️⃣ Sending Suspicious Activity...')
    await emailTemplatesService.sendSuspiciousActivity(userId, {
      activityType: 'Multiple Failed Login Attempts',
      severity: 'high',
      description: '7 failed login attempts detected from an unknown IP address within 10 minutes',
      detectedAt: new Date().toLocaleString(),
      ipAddress: '203.0.113.42',
      location: 'Unknown Location (Moscow, Russia)',
      affectedResources: ['User Account', 'API Keys', 'Settings']
    })
    console.log('   ✅ Sent successfully')
    successCount++
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }
  await delay(1000)

  // ========================================
  // REPORTS (2 templates)
  // ========================================
  console.log('\n📈 REPORTS (2 templates)')
  console.log('─'.repeat(60))

  // 20. Weekly Cost Report
  try {
    console.log('2️⃣0️⃣ Sending Weekly Cost Report...')
    await emailTemplatesService.sendWeeklyCostReport(userId)
    console.log('   ✅ Sent successfully')
    successCount++
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }
  await delay(1000)

  // 21. Monthly Cost Report
  try {
    console.log('2️⃣1️⃣ Sending Monthly Cost Report...')
    await emailTemplatesService.sendMonthlyCostReport(userId)
    console.log('   ✅ Sent successfully')
    successCount++
  } catch (error: any) {
    console.error('   ❌ Failed:', error.message)
    failCount++
  }

  // ========================================
  // SUMMARY
  // ========================================
  console.log('\n' + '━'.repeat(60))
  console.log('📊 TEST SUMMARY')
  console.log('━'.repeat(60))
  console.log(`✅ Successful: ${successCount}/21`)
  console.log(`❌ Failed: ${failCount}/21`)
  console.log('━'.repeat(60))

  if (failCount === 0) {
    console.log('\n🎉 All 21 email templates sent successfully!')
    console.log(`📬 Check your inbox at: ${toEmail}`)
  } else {
    console.log(`\n⚠️  ${failCount} email(s) failed to send. Please check the errors above.`)
    process.exit(1)
  }
}

// Run the test
testAllEmailTemplates()
  .catch(error => {
    console.error('\n❌ Test script failed:', error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
