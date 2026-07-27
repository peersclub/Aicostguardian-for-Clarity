/**
 * Test script for Resend email service
 *
 * Usage: npx tsx scripts/test-resend-email.ts <your-email@example.com>
 */

// Load environment variables from .env.local FIRST
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env.local') })

import { resendEmailService } from '../lib/email/resend-email.service'

async function testResendEmail() {
  const toEmail = process.argv[2]

  if (!toEmail) {
    console.error('❌ Please provide a recipient email address')
    console.error('Usage: npx tsx scripts/test-resend-email.ts <your-email@example.com>')
    process.exit(1)
  }

  console.log('🔄 Testing Resend email service...\n')

  // Check if service is configured
  if (!resendEmailService.isReady()) {
    console.error('❌ Resend email service is not configured')
    console.error('Please set RESEND_API_KEY in your .env.local file')
    process.exit(1)
  }

  console.log('✅ Resend service is configured\n')

  // Test 1: Simple text email
  console.log(`📧 Sending test email to ${toEmail}...`)
  const result1 = await resendEmailService.sendEmail({
    to: toEmail,
    subject: 'Test Email from AI Cost Guardian',
    text: 'This is a test email to verify your Resend configuration is working correctly.',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #667eea;">Test Email</h1>
        <p>This is a test email to verify your Resend configuration is working correctly.</p>
        <p style="color: #666; font-size: 12px; margin-top: 30px;">
          Sent from AI Cost Guardian email testing script
        </p>
      </div>
    `
  })

  if (result1.success) {
    console.log(`✅ Email sent successfully!`)
    console.log(`   Message ID: ${result1.messageId}\n`)
  } else {
    console.error(`❌ Failed to send email: ${result1.error}\n`)
  }

  // Test 2: Welcome email
  console.log('\n⏱️  Waiting 1 second (rate limit: 2 requests/second)...')
  await new Promise(resolve => setTimeout(resolve, 1000))

  console.log('📧 Sending welcome email test...')
  const result2 = await resendEmailService.sendWelcomeEmail(toEmail, 'Test User')

  if (result2.success) {
    console.log(`✅ Welcome email sent successfully!`)
    console.log(`   Message ID: ${result2.messageId}\n`)
  } else {
    console.error(`❌ Failed to send welcome email: ${result2.error}\n`)
  }

  // Test 3: Alert email
  console.log('⏱️  Waiting 1 second (rate limit: 2 requests/second)...')
  await new Promise(resolve => setTimeout(resolve, 1000))

  console.log('📧 Sending alert email test...')
  const result3 = await resendEmailService.sendAlertEmail(
    toEmail,
    'Cost Threshold Warning',
    'Your AI costs are approaching the limit',
    'Your organization has spent $450 out of $500 budget this month. Please review your usage.',
    'high'
  )

  if (result3.success) {
    console.log(`✅ Alert email sent successfully!`)
    console.log(`   Message ID: ${result3.messageId}\n`)
  } else {
    console.error(`❌ Failed to send alert email: ${result3.error}\n`)
  }

  // Summary
  console.log('\n' + '='.repeat(50))
  console.log('📊 Test Summary:')
  console.log('='.repeat(50))
  console.log(`Simple Email: ${result1.success ? '✅ PASS' : '❌ FAIL'}`)
  console.log(`Welcome Email: ${result2.success ? '✅ PASS' : '❌ FAIL'}`)
  console.log(`Alert Email: ${result3.success ? '✅ PASS' : '❌ FAIL'}`)
  console.log('='.repeat(50) + '\n')

  if (result1.success && result2.success && result3.success) {
    console.log('🎉 All tests passed! Resend email service is working correctly.')
  } else {
    console.log('⚠️  Some tests failed. Please check the error messages above.')
    process.exit(1)
  }
}

// Run the test
testResendEmail().catch(error => {
  console.error('❌ Test failed with error:', error)
  process.exit(1)
})
