# Phase 1: Business Intelligence - Detailed Implementation Plan

## 🎯 Overview
Build comprehensive revenue analytics and AI cost analytics to give super admins complete visibility into platform business health and usage patterns.

---

## 📊 Database Schema Analysis

### Existing Tables (Ready to Use)
✅ **Organization** - Has all needed fields:
- `subscription` (SubscriptionTier enum)
- `monthlySpend` (Float) - Current month spending
- `createdAt` (DateTime) - For growth tracking
- `isActive` (Boolean) - For churn analysis
- `_count.users` - User count per org
- `_count.apiKeys` - API key count

✅ **UsageLog** - Perfect for AI cost analytics:
- `provider` (String) - OpenAI, Claude, Gemini, etc.
- `model` (String) - GPT-4, Claude Opus, etc.
- `cost` (Float) - Cost per request
- `timestamp` (DateTime) - Time series data
- `organizationId` - Link to organization
- `userId` - Link to user

✅ **User** - For user analytics:
- `organizationId` - Org membership
- `createdAt` - Signup tracking
- `lastActiveAt` - Activity tracking

### Missing Data (Need to Create)
❌ **Historical subscription changes** - Need to track upgrades/downgrades
❌ **Revenue history** - Need to track MRR over time
❌ **Churn events** - Need to track when orgs become inactive

### Solution: Create New Tables

```prisma
// Track subscription changes over time
model SubscriptionChange {
  id             String           @id @default(cuid())
  organizationId String
  fromTier       SubscriptionTier?
  toTier         SubscriptionTier
  changeType     String          // 'upgrade', 'downgrade', 'new', 'cancel'
  changedBy      String?         // Super admin who made the change
  changeDate     DateTime        @default(now())
  reason         String?         @db.Text
  mrr            Float?          // MRR at time of change

  organization   Organization    @relation(fields: [organizationId], references: [id])

  @@index([organizationId, changeDate])
}

// Track daily/monthly revenue snapshots
model RevenueSnapshot {
  id             String   @id @default(cuid())
  date           DateTime @unique
  totalOrgs      Int
  activeOrgs     Int
  freeOrgs       Int
  starterOrgs    Int
  growthOrgs     Int
  scaleOrgs      Int
  enterpriseOrgs Int
  mrr            Float    // Monthly Recurring Revenue
  arr            Float    // Annual Recurring Revenue
  totalUsers     Int
  newOrgsCount   Int      // New orgs this period
  churnedOrgs    Int      // Orgs that became inactive

  createdAt      DateTime @default(now())

  @@index([date])
}

// Track AI cost by provider per day
model ProviderCostSnapshot {
  id             String   @id @default(cuid())
  date           DateTime
  provider       String   // OpenAI, Claude, Gemini, etc.
  totalCost      Float
  totalTokens    BigInt
  requestCount   Int
  uniqueOrgs     Int      // How many orgs used this provider
  topModel       String?  // Most used model for this provider

  createdAt      DateTime @default(now())

  @@unique([date, provider])
  @@index([date])
  @@index([provider])
}
```

---

## 🔧 API Endpoints to Build

### 1. Revenue Analytics API

#### **GET /api/super-admin/analytics/revenue**
Returns comprehensive revenue metrics

**Response:**
```typescript
{
  // Current Metrics
  mrr: 12450.00,              // Monthly Recurring Revenue
  arr: 149400.00,             // Annual Recurring Revenue (MRR × 12)
  totalOrgs: 25,
  activeOrgs: 23,
  totalUsers: 156,
  avgRevenuePerOrg: 498.00,   // MRR / Active Orgs
  avgRevenuePerUser: 79.81,   // MRR / Total Users

  // Growth Metrics
  mrrGrowth: 15.2,            // % growth from last month
  newOrgsThisMonth: 3,
  churnedOrgsThisMonth: 1,
  churnRate: 4.35,            // % (churned / total orgs)
  netGrowth: 2,               // New - Churned

  // Subscription Breakdown
  tierDistribution: {
    FREE: { count: 15, percentage: 60, mrr: 0 },
    STARTER: { count: 3, percentage: 12, mrr: 1497 },
    GROWTH: { count: 5, percentage: 20, mrr: 4995 },
    SCALE: { count: 1, percentage: 4, mrr: 1499 },
    ENTERPRISE: { count: 1, percentage: 4, mrr: 4459 }
  },

  // Historical Trends (last 12 months)
  mrrTrend: [
    { month: '2024-12', mrr: 12450, orgs: 25 },
    { month: '2024-11', mrr: 10800, orgs: 23 },
    // ... 10 more months
  ],

  // Top Revenue Organizations
  topOrganizations: [
    {
      id: 'org_123',
      name: 'Acme Corp',
      domain: 'acme.com',
      subscription: 'ENTERPRISE',
      monthlySpend: 4459.50,
      users: 45
    },
    // ... top 10
  ],

  // Recent Subscription Changes
  recentChanges: [
    {
      organizationName: 'TechStart Inc',
      fromTier: 'STARTER',
      toTier: 'GROWTH',
      changeDate: '2025-11-18',
      changeType: 'upgrade'
    }
    // ... last 10 changes
  ]
}
```

**Implementation:**
```typescript
// /app/api/super-admin/analytics/revenue/route.ts
export async function GET(req: NextRequest) {
  // 1. Check super admin auth
  // 2. Query current org counts by tier
  // 3. Calculate MRR from subscription tiers (pricing logic)
  // 4. Get historical data from RevenueSnapshot
  // 5. Calculate growth metrics
  // 6. Get top orgs by monthlySpend
  // 7. Get recent subscription changes
  // 8. Return comprehensive analytics
}
```

---

#### **GET /api/super-admin/analytics/revenue/trends**
Detailed trend analysis with time range

**Query Params:**
- `period`: '7d' | '30d' | '90d' | '1y' | 'all'
- `metric`: 'mrr' | 'orgs' | 'users' | 'churn'

**Response:**
```typescript
{
  period: '90d',
  dataPoints: [
    { date: '2025-08-22', value: 8450, change: 2.3 },
    { date: '2025-09-22', value: 10200, change: 20.7 },
    { date: '2025-10-22', value: 11100, change: 8.8 },
    { date: '2025-11-20', value: 12450, change: 12.2 }
  ],
  summary: {
    startValue: 8450,
    endValue: 12450,
    totalChange: 4000,
    percentChange: 47.3,
    trend: 'increasing' // 'increasing' | 'decreasing' | 'stable'
  }
}
```

---

### 2. AI Provider Cost Analytics API

#### **GET /api/super-admin/analytics/ai-costs**
Platform-wide AI usage and cost breakdown

**Response:**
```typescript
{
  // Overall Platform Stats
  totalAICost: 45230.50,      // Total AI spend this month
  totalTokens: 15234567890,   // Total tokens processed
  totalRequests: 1234567,     // Total API requests
  avgCostPerRequest: 0.0366,

  // Provider Breakdown
  providerBreakdown: [
    {
      provider: 'openai',
      displayName: 'OpenAI',
      totalCost: 28450.30,
      percentage: 62.9,
      totalTokens: 9500000000,
      requestCount: 756432,
      avgCostPerRequest: 0.0376,
      trend: 'up',              // vs last month
      trendPercentage: 12.5,

      // Top models for this provider
      topModels: [
        { model: 'gpt-4', cost: 18230.20, percentage: 64.1 },
        { model: 'gpt-4-turbo', cost: 8120.10, percentage: 28.5 },
        { model: 'gpt-3.5-turbo', cost: 2100.00, percentage: 7.4 }
      ]
    },
    {
      provider: 'anthropic',
      displayName: 'Claude (Anthropic)',
      totalCost: 12340.15,
      percentage: 27.3,
      // ... same structure
    },
    // ... more providers
  ],

  // Cost by Time Period (last 30 days)
  costTrend: [
    { date: '2025-11-20', cost: 1850.30, requests: 45231 },
    { date: '2025-11-19', cost: 1620.50, requests: 42103 },
    // ... 30 days
  ],

  // Top Spending Organizations
  topSpendingOrgs: [
    {
      id: 'org_123',
      name: 'Acme Corp',
      domain: 'acme.com',
      aiCostThisMonth: 8450.30,
      percentageOfTotal: 18.7,
      primaryProvider: 'openai',
      requestCount: 145230,
      avgCostPerRequest: 0.0582,
      trend: 'up',
      trendPercentage: 340.5,  // 🚨 Anomaly!
      isAnomaly: true
    },
    // ... top 20
  ],

  // Cost Anomalies (organizations with unusual spending)
  anomalies: [
    {
      organizationId: 'org_123',
      organizationName: 'Acme Corp',
      currentCost: 8450.30,
      averageCost: 2100.50,
      deviation: 302.3,         // Percent above average
      severity: 'high',         // 'low' | 'medium' | 'high' | 'critical'
      detectedAt: '2025-11-19T10:30:00Z',
      possibleCauses: [
        'Spike in API usage (10x normal)',
        'Using expensive models (GPT-4)',
        'Possible API key sharing'
      ]
    }
  ],

  // Model Efficiency Analysis
  modelEfficiency: [
    {
      model: 'gpt-4',
      totalCost: 18230.20,
      totalRequests: 234567,
      avgCostPerRequest: 0.0777,
      avgTokensPerRequest: 1250,
      costPerToken: 0.000062,
      efficiency: 'expensive'   // Based on cost per value delivered
    },
    {
      model: 'claude-3-sonnet',
      totalCost: 6789.40,
      totalRequests: 345678,
      avgCostPerRequest: 0.0196,
      avgTokensPerRequest: 980,
      costPerToken: 0.000020,
      efficiency: 'optimal'
    }
    // ... all models
  ]
}
```

**Implementation:**
```typescript
// /app/api/super-admin/analytics/ai-costs/route.ts
export async function GET(req: NextRequest) {
  // 1. Auth check
  // 2. Aggregate UsageLog by provider
  // 3. Calculate totals and percentages
  // 4. Get time series data
  // 5. Identify top spending orgs
  // 6. Detect anomalies (>2x std deviation)
  // 7. Calculate model efficiency metrics
  // 8. Return comprehensive analytics
}
```

---

#### **GET /api/super-admin/analytics/ai-costs/organization/:id**
Detailed AI cost breakdown for specific organization

**Response:**
```typescript
{
  organization: {
    id: 'org_123',
    name: 'Acme Corp',
    subscription: 'ENTERPRISE'
  },

  // Cost Summary
  totalCost: 8450.30,
  totalTokens: 2345678900,
  totalRequests: 145230,
  avgCostPerRequest: 0.0582,

  // By Provider
  providerBreakdown: [ /* same structure as above */ ],

  // By User (top 10 users in this org)
  topUsers: [
    {
      userId: 'user_456',
      userName: 'John Doe',
      email: 'john@acme.com',
      totalCost: 2340.50,
      requestCount: 34567,
      primaryProvider: 'openai',
      primaryModel: 'gpt-4'
    }
  ],

  // Daily trend for this org
  dailyCosts: [
    { date: '2025-11-20', cost: 340.50, requests: 5230 },
    // ... 30 days
  ],

  // Spending forecast
  forecast: {
    projectedMonthEndCost: 9800.50,
    daysRemaining: 10,
    avgDailyCost: 282.01,
    projectedExceedsBudget: false,
    budgetLimit: 10000.00
  }
}
```

---

### 3. Enhanced Organization Details API

#### **GET /api/super-admin/organizations/:id/details**
Comprehensive organization profile with analytics

**Response:**
```typescript
{
  // Basic Info
  organization: {
    id: 'org_123',
    name: 'Acme Corp',
    domain: 'acme.com',
    subscription: 'ENTERPRISE',
    isActive: true,
    createdAt: '2024-06-15T00:00:00Z',
    industry: 'Technology',
    size: '201-500',
    monthlySpend: 4459.50
  },

  // Health Score
  healthScore: {
    overall: 85,              // 0-100
    components: {
      userActivity: 90,       // High user engagement
      aiUsage: 85,           // Healthy AI usage
      paymentStatus: 100,    // Payment method valid
      budgetUtilization: 65  // Not over budget
    },
    status: 'healthy',       // 'excellent' | 'healthy' | 'warning' | 'critical'
    issues: []              // Array of issues if any
  },

  // Usage Stats
  usage: {
    totalUsers: 45,
    activeUsers: 38,         // Active in last 7 days
    totalApiKeys: 12,
    activeApiKeys: 8,        // Used in last 30 days
    aiCostThisMonth: 8450.30,
    aiCostLastMonth: 2485.20,
    percentChange: 240.2
  },

  // Spending Trend (last 30 days)
  spendingTrend: [
    { date: '2025-11-20', cost: 340.50 },
    { date: '2025-11-19', cost: 298.30 },
    // ... 30 days
  ],

  // Activity Metrics
  activity: {
    lastUserLogin: '2025-11-20T15:30:00Z',
    lastApiCall: '2025-11-20T16:45:00Z',
    apiCallsToday: 5234,
    apiCallsThisWeek: 45230,
    avgDailyApiCalls: 6461
  },

  // User Growth
  userGrowth: [
    { month: '2024-06', count: 5 },
    { month: '2024-07', count: 12 },
    { month: '2024-08', count: 23 },
    { month: '2024-09', count: 35 },
    { month: '2024-10', count: 42 },
    { month: '2024-11', count: 45 }
  ],

  // Subscription History
  subscriptionHistory: [
    {
      tier: 'ENTERPRISE',
      startDate: '2024-09-15',
      changeType: 'upgrade',
      changedBy: 'victor@aicostguardian.com'
    },
    {
      tier: 'GROWTH',
      startDate: '2024-07-01',
      changeType: 'upgrade',
      changedBy: null  // Self-service upgrade
    },
    {
      tier: 'STARTER',
      startDate: '2024-06-15',
      changeType: 'new',
      changedBy: null
    }
  ],

  // Recent Activity Log
  recentActivity: [
    {
      type: 'api_key_created',
      description: 'New OpenAI API key added',
      user: 'john@acme.com',
      timestamp: '2025-11-20T10:30:00Z'
    },
    {
      type: 'user_invited',
      description: 'Invited sarah.johnson@acme.com',
      user: 'admin@acme.com',
      timestamp: '2025-11-19T14:20:00Z'
    }
    // ... last 20 activities
  ]
}
```

---

## 🎨 UI Components to Build

### 1. Revenue Analytics Dashboard (New Tab in Super Admin)

**File:** `app/super-admin/revenue-analytics-tab.tsx`

**Components:**
```
├── Revenue Stats Grid
│   ├── MRR Card (large)
│   ├── ARR Card (large)
│   ├── Total Orgs Card
│   ├── Active Orgs Card
│   ├── MRR Growth Card (with percentage)
│   └── Churn Rate Card
│
├── MRR Trend Chart (Line Chart)
│   └── Last 12 months MRR with month-over-month growth
│
├── Subscription Distribution
│   ├── Pie Chart (tier breakdown)
│   └── Table with counts and MRR per tier
│
├── Top Revenue Organizations Table
│   ├── Sortable by revenue
│   ├── Shows subscription tier
│   ├── Shows user count
│   └── Click to view details
│
└── Recent Subscription Changes
    └── Timeline of upgrades/downgrades
```

---

### 2. AI Cost Analytics Dashboard (New Tab)

**File:** `app/super-admin/ai-cost-analytics-tab.tsx`

**Components:**
```
├── AI Cost Stats Grid
│   ├── Total AI Spend (large)
│   ├── Total Requests
│   ├── Avg Cost per Request
│   ├── Most Used Provider
│   └── Anomaly Count (red if > 0)
│
├── Provider Breakdown
│   ├── Pie Chart (cost by provider)
│   └── Bar Chart (requests by provider)
│
├── Cost Trend Chart (Line Chart)
│   └── Last 30 days with provider breakdown
│
├── Top Spending Organizations Table
│   ├── Shows cost and trend
│   ├── Highlights anomalies in red
│   ├── Shows primary provider
│   └── Click to view detailed breakdown
│
├── Anomaly Alerts Panel
│   └── Cards for each anomaly with severity
│
└── Model Efficiency Table
    └── Shows cost per request by model
```

---

### 3. Enhanced Organization Details Modal

**File:** Update `app/super-admin/super-admin-client.tsx`

**Add to existing modal:**
```
├── Health Score Widget (new)
│   └── Circular progress with score breakdown
│
├── Spending Trend Mini Chart (new)
│   └── Sparkline for last 30 days
│
├── User Activity Stats (new)
│   └── Active users, last login, API calls
│
├── AI Usage Breakdown (new)
│   └── Mini chart of provider usage
│
└── Recent Activity Log (new)
    └── Last 10 activities with timestamps
```

---

## 📅 Implementation Timeline

### Day 1-2: Database & Infrastructure
- [ ] Create database migration for new tables
- [ ] Run migration
- [ ] Create seed data for testing
- [ ] Test data integrity

### Day 3-4: Revenue Analytics API
- [ ] Build `/api/super-admin/analytics/revenue`
- [ ] Build `/api/super-admin/analytics/revenue/trends`
- [ ] Test with real data
- [ ] Optimize queries

### Day 5-6: AI Cost Analytics API
- [ ] Build `/api/super-admin/analytics/ai-costs`
- [ ] Build `/api/super-admin/analytics/ai-costs/organization/:id`
- [ ] Implement anomaly detection algorithm
- [ ] Test and optimize

### Day 7-8: Enhanced Org Details API
- [ ] Build `/api/super-admin/organizations/:id/details`
- [ ] Implement health score calculation
- [ ] Test comprehensive data retrieval
- [ ] Optimize joins and queries

### Day 9-10: Revenue Analytics UI
- [ ] Create stats grid components
- [ ] Build MRR trend chart
- [ ] Build subscription distribution charts
- [ ] Build top orgs table
- [ ] Integrate with API

### Day 11-12: AI Cost Analytics UI
- [ ] Create cost stats grid
- [ ] Build provider breakdown charts
- [ ] Build cost trend chart
- [ ] Build anomaly alerts panel
- [ ] Integrate with API

### Day 13-14: Enhanced Org Details UI
- [ ] Build health score widget
- [ ] Build mini spending chart
- [ ] Build activity stats panel
- [ ] Build activity log
- [ ] Integrate with API
- [ ] Polish and bug fixes

---

## 🧪 Testing Strategy

### Unit Tests
- Test all calculation functions (MRR, growth rate, etc.)
- Test anomaly detection algorithm
- Test health score calculation

### Integration Tests
- Test all API endpoints with mock data
- Test database queries
- Test error handling

### E2E Tests
- Test full user flow in super admin panel
- Test data refresh and real-time updates
- Test chart interactions

### Performance Tests
- Ensure queries complete in < 500ms
- Test with 1000+ organizations
- Test with millions of usage logs

---

## 🚀 Deployment Checklist

- [ ] Database migrations run successfully
- [ ] All tests passing
- [ ] API endpoints documented
- [ ] UI components responsive
- [ ] Error handling implemented
- [ ] Loading states added
- [ ] Empty states handled
- [ ] Security audit (super admin only access)
- [ ] Performance optimization done
- [ ] Analytics tracking added
- [ ] Documentation updated

---

## 📈 Success Metrics

After Phase 1 completion, super admin should be able to answer:

✅ What is our MRR and how is it trending?
✅ Which subscription tier is most profitable?
✅ What is our churn rate?
✅ How much are we spending on AI providers?
✅ Which organizations are spending the most on AI?
✅ Are there any cost anomalies we should investigate?
✅ Which AI provider is most popular?
✅ What is the health status of each organization?
✅ Which organizations might churn soon?
✅ What is our customer lifetime value?

---

**Next Steps:** Start with database migrations and infrastructure setup.
