-- Validation Script: Check all created performance indexes
-- Run after applying add_performance_indexes migration

-- =========================================================================
-- CHECK INDEX EXISTENCE
-- =========================================================================

SELECT
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND indexname IN (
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
  )
ORDER BY tablename, indexname;

-- =========================================================================
-- COUNT BY TABLE
-- =========================================================================

SELECT
  tablename,
  COUNT(*) as new_indexes
FROM pg_indexes
WHERE schemaname = 'public'
  AND indexname LIKE '%_idx'
  AND indexname NOT LIKE '%pkey%'
GROUP BY tablename
ORDER BY tablename;

-- =========================================================================
-- CHECK INDEX SIZES
-- =========================================================================

SELECT
  schemaname || '.' || tablename AS table_name,
  indexname,
  pg_size_pretty(pg_relation_size(indexrelid)) AS index_size
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
  AND indexname IN (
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
  )
ORDER BY table_name, indexname;
