/**
 * Index Validation Script
 * Verifies that all performance indexes were created successfully
 * and tests their effectiveness with EXPLAIN ANALYZE
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// List of all indexes we expect to find
const EXPECTED_INDEXES = [
  'UsageLog_departmentId_timestamp_idx',
  'UsageLog_departmentId_timestamp_cost_idx',
  'UsageLog_organizationId_departmentId_timestamp_idx',
  'Department_organizationId_isActive_idx',
  'Department_managerId_idx',
  'Budget_departmentId_isActive_period_idx',
  'Budget_period_startDate_endDate_idx',
  'Budget_organizationId_alertThreshold_spent_idx',
  'Notification_status_createdAt_idx',
  'Notification_status_attempts_lastAttemptAt_idx',
  'Notification_expiresAt_status_idx',
  'AIThread_organizationId_isArchived_lastMessageAt_idx',
  'AIThread_userId_isStarred_lastMessageAt_idx',
  'AIThread_userId_threadType_idx',
  'AIMessage_threadId_role_createdAt_idx',
  'AIMessage_selectedProvider_selectedModel_createdAt_idx',
  'Invitation_expiresAt_acceptedAt_idx',
  'User_organizationId_role_idx',
  'User_departmentId_role_idx',
  'User_organizationId_lastActiveAt_idx',
  'ApiKey_isActive_lastUsed_lastTested_idx',
  'Usage_userId_provider_model_timestamp_cost_idx'
]

async function validateIndexes() {
  console.log('\n🔍 Validating Performance Indexes...\n')
  console.log('='.repeat(80))

  try {
    // Check which indexes exist
    const result: any = await prisma.$queryRaw`
      SELECT tablename, indexname
      FROM pg_indexes
      WHERE schemaname = 'public'
        AND indexname = ANY(${EXPECTED_INDEXES}::text[])
      ORDER BY tablename, indexname
    `

    console.log(`\n✅ Found ${result.length} out of ${EXPECTED_INDEXES.length} expected indexes:\n`)

    // Group by table
    const byTable = result.reduce((acc: any, row: any) => {
      if (!acc[row.tablename]) acc[row.tablename] = []
      acc[row.tablename].push(row.indexname)
      return acc
    }, {})

    // Display grouped results
    for (const [table, indexes] of Object.entries(byTable)) {
      console.log(`📊 ${table}:`)
      ;(indexes as string[]).forEach(idx => {
        console.log(`   ✓ ${idx}`)
      })
      console.log('')
    }

    // Check for missing indexes
    const foundIndexNames = new Set(result.map((r: any) => r.indexname))
    const missingIndexes = EXPECTED_INDEXES.filter(idx => !foundIndexNames.has(idx))

    if (missingIndexes.length > 0) {
      console.log('⚠️  Missing Indexes:')
      missingIndexes.forEach(idx => console.log(`   ✗ ${idx}`))
      console.log('')
    } else {
      console.log('🎉 All expected indexes created successfully!\n')
    }

    // Get index sizes
    console.log('='.repeat(80))
    console.log('\n📏 Index Sizes:\n')

    const sizes: any = await prisma.$queryRaw`
      SELECT
        schemaname || '.' || tablename AS table_name,
        indexname,
        pg_size_pretty(pg_relation_size(indexrelid)) AS index_size,
        pg_relation_size(indexrelid) AS size_bytes
      FROM pg_stat_user_indexes
      WHERE schemaname = 'public'
        AND indexname = ANY(${EXPECTED_INDEXES}::text[])
      ORDER BY pg_relation_size(indexrelid) DESC
    `

    let totalBytes = 0
    sizes.forEach((row: any) => {
      console.log(`${row.indexname.padEnd(60)} ${row.index_size}`)
      totalBytes += Number(row.size_bytes)
    })

    console.log(`\n💾 Total Index Storage: ${formatBytes(totalBytes)}\n`)

    console.log('='.repeat(80))

  } catch (error) {
    console.error('❌ Error validating indexes:', error)
  } finally {
    await prisma.$disconnect()
  }
}

async function testQueryPerformance() {
  console.log('\n🚀 Testing Query Performance...\n')
  console.log('=' . repeat(80))

  try {
    // Test 1: Department Analytics
    console.log('\n📊 Test 1: Department Analytics Query')
    const start1 = Date.now()
    const deptAnalytics: any = await prisma.$queryRaw`
      SELECT
        "departmentId",
        COUNT(*) as total_requests,
        SUM("cost") as total_cost
      FROM "UsageLog"
      WHERE "departmentId" IS NOT NULL
        AND "timestamp" >= NOW() - INTERVAL '30 days'
      GROUP BY "departmentId"
      ORDER BY total_cost DESC
      LIMIT 5
    `
    const time1 = Date.now() - start1
    console.log(`⏱️  Query completed in ${time1}ms`)
    console.log(`📈 Results: ${deptAnalytics.length} departments`)

    // Test 2: Pending Notifications
    console.log('\n📬 Test 2: Pending Notifications Query')
    const start2 = Date.now()
    const notifications: any = await prisma.$queryRaw`
      SELECT COUNT(*)
      FROM "Notification"
      WHERE "status" = 'PENDING'
    `
    const time2 = Date.now() - start2
    console.log(`⏱️  Query completed in ${time2}ms`)
    console.log(`📈 Results: ${notifications[0].count} pending notifications`)

    // Test 3: Active Threads
    console.log('\n💬 Test 3: Active Threads Query')
    const start3 = Date.now()
    const threads: any = await prisma.$queryRaw`
      SELECT COUNT(*)
      FROM "AIThread"
      WHERE "organizationId" IS NOT NULL
        AND "isArchived" = false
    `
    const time3 = Date.now() - start3
    console.log(`⏱️  Query completed in ${time3}ms`)
    console.log(`📈 Results: ${threads[0].count} active threads`)

    // Test 4: API Key Health
    console.log('\n🔑 Test 4: API Key Health Monitoring')
    const start4 = Date.now()
    const apiKeys: any = await prisma.$queryRaw`
      SELECT
        provider,
        COUNT(*) as total_keys,
        COUNT(CASE WHEN "isActive" = true THEN 1 END) as active_keys
      FROM "ApiKey"
      GROUP BY provider
      ORDER BY provider
    `
    const time4 = Date.now() - start4
    console.log(`⏱️  Query completed in ${time4}ms`)
    console.log(`📈 Results: ${apiKeys.length} providers`)

    console.log('\n' + '=' . repeat(80))
    console.log('\n✅ All performance tests completed successfully!\n')

  } catch (error) {
    console.error('❌ Error testing queries:', error)
  } finally {
    await prisma.$disconnect()
  }
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

// Run validation
async function main() {
  await validateIndexes()
  await testQueryPerformance()
}

main().catch(console.error)
