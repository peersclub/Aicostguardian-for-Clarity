-- Performance Test Queries
-- Test critical queries to verify index usage and performance

-- =========================================================================
-- TEST 1: Department Analytics Query (UsageLog_departmentId_timestamp_idx)
-- =========================================================================

EXPLAIN ANALYZE
SELECT
  "departmentId",
  COUNT(*) as total_requests,
  SUM("cost") as total_cost,
  SUM("totalTokens") as total_tokens,
  AVG("cost") as avg_cost
FROM "UsageLog"
WHERE "departmentId" IS NOT NULL
  AND "timestamp" >= NOW() - INTERVAL '30 days'
GROUP BY "departmentId"
ORDER BY total_cost DESC;

-- =========================================================================
-- TEST 2: Organization + Department Analytics (UsageLog_organizationId_departmentId_timestamp_idx)
-- =========================================================================

EXPLAIN ANALYZE
SELECT
  "organizationId",
  "departmentId",
  DATE_TRUNC('day', "timestamp") as day,
  SUM("cost") as daily_cost
FROM "UsageLog"
WHERE "timestamp" >= NOW() - INTERVAL '7 days'
GROUP BY "organizationId", "departmentId", DATE_TRUNC('day', "timestamp")
ORDER BY "organizationId", day DESC;

-- =========================================================================
-- TEST 3: Active Departments Query (Department_organizationId_isActive_idx)
-- =========================================================================

EXPLAIN ANALYZE
SELECT
  d.*,
  COUNT(ul.id) as usage_count,
  SUM(ul.cost) as total_cost
FROM "Department" d
LEFT JOIN "UsageLog" ul ON d.id = ul."departmentId"
WHERE d."isActive" = true
  AND d."organizationId" IS NOT NULL
GROUP BY d.id
ORDER BY total_cost DESC;

-- =========================================================================
-- TEST 4: Budget Monitoring Query (Budget_departmentId_isActive_period_idx)
-- =========================================================================

EXPLAIN ANALYZE
SELECT
  b.*,
  (b."spent" / b."limit" * 100) as usage_percentage
FROM "Budget" b
WHERE b."departmentId" IS NOT NULL
  AND b."isActive" = true
  AND b."period" = 'MONTHLY'
  AND b."spent" > (b."limit" * 0.8)  -- Over 80% budget
ORDER BY usage_percentage DESC;

-- =========================================================================
-- TEST 5: Pending Notifications Query (Notification_status_createdAt_idx)
-- =========================================================================

EXPLAIN ANALYZE
SELECT *
FROM "Notification"
WHERE "status" = 'PENDING'
ORDER BY "createdAt" DESC
LIMIT 100;

-- =========================================================================
-- TEST 6: User Organization Lookups (User_organizationId_role_idx)
-- =========================================================================

EXPLAIN ANALYZE
SELECT
  u.*,
  COUNT(ul.id) as usage_count
FROM "User" u
LEFT JOIN "UsageLog" ul ON u.id = ul."userId"
WHERE u."organizationId" IS NOT NULL
  AND u."role" IN ('ADMIN', 'SUPER_ADMIN')
GROUP BY u.id
ORDER BY usage_count DESC;

-- =========================================================================
-- TEST 7: Thread Queries (AIThread_organizationId_isArchived_lastMessageAt_idx)
-- =========================================================================

EXPLAIN ANALYZE
SELECT *
FROM "AIThread"
WHERE "organizationId" IS NOT NULL
  AND "isArchived" = false
ORDER BY "lastMessageAt" DESC
LIMIT 50;

-- =========================================================================
-- TEST 8: API Key Health Monitoring (ApiKey_isActive_lastUsed_lastTested_idx)
-- =========================================================================

EXPLAIN ANALYZE
SELECT
  provider,
  COUNT(*) as total_keys,
  COUNT(CASE WHEN "isActive" = true THEN 1 END) as active_keys,
  MAX("lastUsed") as most_recent_use,
  MAX("lastTested") as most_recent_test
FROM "ApiKey"
WHERE "isActive" = true
GROUP BY provider
ORDER BY provider;
