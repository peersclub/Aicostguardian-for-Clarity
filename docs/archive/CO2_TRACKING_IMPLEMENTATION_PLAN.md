# CO2 Savings Tracking Feature - Detailed Implementation Plan

**Feature Name**: AI Carbon Footprint Tracker
**Goal**: Track and display CO2 savings at query, thread, user, and company levels
**Inspiration**: Uber's CO2 savings feature
**Priority**: High-impact sustainability feature
**Estimated Timeline**: 3-4 weeks

---

## 📋 Executive Summary

This feature will calculate and display the carbon footprint of AI usage across all tracked queries, enabling users to:
- See real-time CO2 impact per AI query
- Compare carbon footprint across different AI models and providers
- Track CO2 savings by optimizing model selection
- Generate sustainability reports at individual and organizational levels
- Gamify sustainable AI usage with badges and achievements

---

## 🔬 Phase 1: Research & Standards (3-5 days)

### 1.1 Global CO2 Calculation Standards

**Industry Standards to Research:**
- ✅ **ML CO2 Impact** framework (https://mlco2.github.io/impact/)
- ✅ **Green Software Foundation** standards
- ✅ **CodeCarbon** methodology
- ✅ **Google's Carbon Footprint** calculation for cloud services
- ✅ **Microsoft Azure Carbon Calculator** approach

**Key Metrics to Track:**
- **Energy per token** (kWh/token) by model
- **Carbon intensity** (gCO2/kWh) by data center region
- **Model size** and architecture impact
- **Training vs inference** emissions (we track inference only)

### 1.2 AI Provider Carbon Data

**Research Required for Each Provider:**

| Provider | Data Center Locations | PUE* | Carbon Intensity | Renewable % |
|----------|----------------------|------|------------------|-------------|
| OpenAI | Azure (US-East, West) | ~1.2 | 385 gCO2/kWh (US avg) | ~60% |
| Anthropic | AWS/GCP (US-West) | ~1.1 | 220 gCO2/kWh (West) | ~85% |
| Google (Gemini) | GCP Global | ~1.1 | 220 gCO2/kWh | ~100%** |
| xAI (Grok) | Custom DC | ~1.3 | TBD | ~50% |
| Perplexity | Multi-cloud | ~1.2 | 300 gCO2/kWh (avg) | ~70% |
| Cohere | AWS | ~1.2 | 385 gCO2/kWh | ~60% |
| Mistral | EU Data Centers | ~1.15 | 300 gCO2/kWh (EU avg) | ~75% |

*PUE = Power Usage Effectiveness (data center efficiency)
**Google claims carbon-neutral operations

### 1.3 Model Energy Consumption

**Energy per 1M Tokens (Estimated):**

| Model Family | Size | Energy (kWh/1M tokens) | Source |
|--------------|------|----------------------|--------|
| GPT-4 | ~1.7T params | 0.15 - 0.25 | Industry estimates |
| GPT-3.5-turbo | ~175B params | 0.05 - 0.08 | Industry estimates |
| Claude 3 Opus | ~500B params | 0.10 - 0.18 | Estimated |
| Claude 3 Sonnet | ~200B params | 0.05 - 0.10 | Estimated |
| Claude 3 Haiku | ~50B params | 0.02 - 0.04 | Estimated |
| Gemini Pro | ~540B params | 0.08 - 0.15 | Google data |
| Gemini Flash | ~175B params | 0.03 - 0.06 | Google data |
| Grok-2 | ~300B params | 0.08 - 0.12 | Estimated |
| Mistral Large | ~175B params | 0.05 - 0.09 | Estimated |

**Formula:**
```
CO2 (grams) = Tokens × (kWh/Token) × Carbon Intensity (gCO2/kWh) × PUE
```

---

## 🏗️ Phase 2: Database Architecture (2-3 days)

### 2.1 Schema Changes

**Add to existing `ApiUsage` model:**

```prisma
model ApiUsage {
  // ... existing fields ...

  // CO2 Tracking Fields
  energyConsumptionKwh  Float?    @default(0) // Energy consumed (kWh)
  co2EmissionsGrams     Float?    @default(0) // CO2 emissions (grams)
  co2Saved              Float?    @default(0) // CO2 saved vs baseline (grams)
  carbonIntensity       Float?    @default(385) // gCO2/kWh at query time
  dataCenter            String?   // Data center location
  renewableEnergy       Float?    @default(0) // Renewable energy % (0-100)

  @@index([userId, co2EmissionsGrams])
  @@index([organizationId, co2EmissionsGrams])
}
```

**Create new `Co2Benchmark` model** (for baseline comparisons):

```prisma
model Co2Benchmark {
  id                    String    @id @default(uuid())
  provider              String    // "openai", "anthropic", etc.
  model                 String    // Specific model name
  energyPerMToken       Float     // kWh per 1M tokens
  carbonIntensity       Float     // gCO2/kWh (by region)
  dataCenter            String    // Location
  pueRating             Float     // Power Usage Effectiveness
  renewablePercent      Float     // % renewable energy
  lastUpdated           DateTime  @updatedAt
  source                String?   // "provider", "mlco2", "estimated"

  @@unique([provider, model, dataCenter])
  @@index([provider, model])
}
```

**Create `Co2Analytics` aggregation table** (for fast queries):

```prisma
model Co2Analytics {
  id                    String    @id @default(uuid())
  entityType            String    // "user", "organization", "thread"
  entityId              String    // The user/org/thread ID
  period                String    // "daily", "weekly", "monthly"
  date                  DateTime  // Start of period

  totalCo2Grams         Float     @default(0)
  totalEnergykWh        Float     @default(0)
  co2SavedGrams         Float     @default(0)
  queryCount            Int       @default(0)
  tokenCount            Int       @default(0)

  // Breakdown by provider
  providerBreakdown     Json?     // {"openai": 120.5, "anthropic": 85.3}

  // Comparison metrics
  equivalentTrees       Float?    // Trees needed to offset
  equivalentKmDriving   Float?    // km of driving equivalent
  equivalentPhoneCharges Int?     // Phone charges equivalent

  createdAt             DateTime  @default(now())
  updatedAt             DateTime  @updatedAt

  @@unique([entityType, entityId, period, date])
  @@index([entityType, entityId, date])
}
```

### 2.2 Migration Plan

```bash
# Create migration
npx prisma migrate dev --name add_co2_tracking

# Seed initial benchmark data
npm run db:seed -- --co2-benchmarks
```

---

## ⚙️ Phase 3: Backend Implementation (5-7 days)

### 3.1 CO2 Calculation Service

**Create `/lib/services/co2-calculation.service.ts`:**

```typescript
interface Co2CalculationInput {
  provider: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  dataCenter?: string;
}

interface Co2CalculationResult {
  energyConsumptionKwh: number;
  co2EmissionsGrams: number;
  co2SavedGrams: number;
  carbonIntensity: number;
  dataCenter: string;
  renewableEnergy: number;
  equivalents: {
    trees: number;
    kmDriving: number;
    phoneCharges: number;
  };
}

class Co2CalculationService {
  // Main calculation method
  async calculateCo2(input: Co2CalculationInput): Promise<Co2CalculationResult>

  // Get benchmark data for a model
  async getBenchmark(provider: string, model: string): Promise<Co2Benchmark>

  // Calculate CO2 saved vs baseline (e.g., GPT-4 vs GPT-3.5)
  async calculateSavings(current: Co2Result, baseline: Co2Result): Promise<number>

  // Convert CO2 to equivalents (trees, km, etc.)
  convertToEquivalents(co2Grams: number): Co2Equivalents
}
```

**Key Formulas:**

```typescript
// Energy consumption
const totalTokens = promptTokens + completionTokens;
const energyKwh = (totalTokens / 1_000_000) * benchmark.energyPerMToken;

// CO2 emissions
const co2Grams = energyKwh * benchmark.carbonIntensity * benchmark.pueRating;

// Adjust for renewable energy
const netCo2 = co2Grams * (1 - benchmark.renewablePercent / 100);

// CO2 equivalents
const trees = co2Grams / 21_772; // 1 tree absorbs ~21.77kg CO2/year
const kmDriving = co2Grams / 120; // ~120g CO2/km for average car
const phoneCharges = co2Grams / 8; // ~8g CO2 per full phone charge
```

### 3.2 Real-time Integration

**Update `/lib/services/proxy-middleware.service.ts`:**

```typescript
// After storing usage data, calculate and store CO2
const co2Result = await co2CalculationService.calculateCo2({
  provider: usage.provider,
  model: usage.model,
  promptTokens: usage.promptTokens,
  completionTokens: usage.completionTokens,
});

// Update ApiUsage record with CO2 data
await prisma.apiUsage.update({
  where: { id: usage.id },
  data: {
    energyConsumptionKwh: co2Result.energyConsumptionKwh,
    co2EmissionsGrams: co2Result.co2EmissionsGrams,
    co2Saved: co2Result.co2SavedGrams,
    carbonIntensity: co2Result.carbonIntensity,
    dataCenter: co2Result.dataCenter,
    renewableEnergy: co2Result.renewableEnergy,
  },
});
```

### 3.3 Aggregation Service

**Create `/lib/services/co2-aggregation.service.ts`:**

```typescript
class Co2AggregationService {
  // Aggregate CO2 for a user
  async aggregateUserCo2(userId: string, period: 'day' | 'week' | 'month'): Promise<Co2Analytics>

  // Aggregate CO2 for an organization
  async aggregateOrgCo2(orgId: string, period: 'day' | 'week' | 'month'): Promise<Co2Analytics>

  // Aggregate CO2 for a thread/conversation
  async aggregateThreadCo2(threadId: string): Promise<Co2Analytics>

  // Get CO2 leaderboard (users/orgs with lowest emissions)
  async getCo2Leaderboard(orgId: string, limit: number): Promise<Co2LeaderboardEntry[]>

  // Run periodic aggregation (cron job)
  async runDailyAggregation(): Promise<void>
}
```

### 3.4 API Endpoints

**Create `/app/api/co2/route.ts`** - Get CO2 stats

```typescript
// GET /api/co2?level=user&id=xyz&period=month
// GET /api/co2?level=organization&id=abc&period=week
// GET /api/co2?level=thread&id=thread-123
```

**Create `/app/api/co2/compare/route.ts`** - Compare models/providers

```typescript
// GET /api/co2/compare?models=gpt-4,gpt-3.5-turbo&period=month
// Returns comparative CO2 data
```

**Create `/app/api/co2/leaderboard/route.ts`** - Get leaderboard

```typescript
// GET /api/co2/leaderboard?orgId=xyz&limit=10
// Returns top users/teams with lowest emissions
```

**Create `/app/api/co2/benchmarks/route.ts`** - Get/update benchmarks

```typescript
// GET /api/co2/benchmarks
// POST /api/co2/benchmarks (admin only - update benchmark data)
```

---

## 🎨 Phase 4: Frontend Implementation (5-7 days)

### 4.1 CO2 Display Components

**Create `/components/co2/Co2Badge.tsx`** - Show CO2 per query

```tsx
interface Co2BadgeProps {
  co2Grams: number;
  size?: 'sm' | 'md' | 'lg';
  showEquivalent?: boolean;
  variant?: 'green' | 'yellow' | 'red'; // Based on threshold
}

// Usage: <Co2Badge co2Grams={12.5} showEquivalent variant="green" />
// Displays: "🌱 12.5g CO2 • 1.5 phone charges"
```

**Create `/components/co2/Co2Widget.tsx`** - Dashboard widget

```tsx
// Shows total CO2, savings, trend, and equivalents
// Similar to Uber's "Your CO2 savings" widget
interface Co2WidgetProps {
  level: 'user' | 'organization';
  entityId: string;
  period: 'day' | 'week' | 'month';
}
```

**Create `/components/co2/Co2Chart.tsx`** - CO2 over time chart

```tsx
// Line/bar chart showing CO2 emissions over time
// Supports comparison between models/providers
interface Co2ChartProps {
  data: Co2Analytics[];
  chartType: 'line' | 'bar' | 'area';
  showBaseline?: boolean;
  compareModels?: string[];
}
```

**Create `/components/co2/Co2Comparison.tsx`** - Model comparison

```tsx
// Side-by-side comparison of CO2 for different models
// Shows which model is more eco-friendly
interface Co2ComparisonProps {
  models: Array<{ name: string; co2Grams: number }>;
  highlightBest?: boolean;
}
```

**Create `/components/co2/Co2Leaderboard.tsx`** - Gamification

```tsx
// Shows top users/teams with lowest CO2 emissions
// Includes badges, achievements, streaks
interface Co2LeaderboardProps {
  organizationId: string;
  limit?: number;
  period: 'week' | 'month' | 'year';
}
```

### 4.2 Integration Points

**1. Query-level Display** (`/components/chat/ChatMessage.tsx`)
```tsx
// Add CO2 badge to each AI response
<ChatMessage>
  {message.content}
  <Co2Badge co2Grams={message.co2EmissionsGrams} size="sm" />
</ChatMessage>
```

**2. Thread-level Display** (`/app/aioptimise/page.tsx`)
```tsx
// Show total CO2 for conversation
<ThreadHeader>
  <h2>Conversation</h2>
  <Co2Badge co2Grams={threadCo2} showEquivalent />
</ThreadHeader>
```

**3. User Dashboard** (`/app/dashboard/page.tsx`)
```tsx
// Add CO2 widget to main dashboard
<DashboardGrid>
  <UsageWidget />
  <CostWidget />
  <Co2Widget level="user" entityId={userId} period="month" /> {/* NEW */}
</DashboardGrid>
```

**4. Organization Dashboard** (`/app/organization/analytics/page.tsx`)
```tsx
// Organization-wide CO2 analytics
<AnalyticsPage>
  <Co2Widget level="organization" entityId={orgId} period="month" />
  <Co2Chart data={orgCo2Data} chartType="area" />
  <Co2Leaderboard organizationId={orgId} limit={10} />
</AnalyticsPage>
```

**5. Settings Page** (`/app/settings/sustainability/page.tsx`)
```tsx
// New sustainability settings page
<SustainabilitySettings>
  <EcoModeToggle /> {/* Auto-select most eco-friendly model */}
  <Co2ThresholdSettings /> {/* Alert when CO2 exceeds threshold */}
  <BenchmarkSettings /> {/* Update/view CO2 benchmarks */}
  <CertificateGeneration /> {/* Generate sustainability certificate */}
</SustainabilitySettings>
```

### 4.3 UI Design System

**Color Coding (based on glass morphism design):**
```css
/* Green - Low CO2 (< 10g) */
.co2-badge-green {
  background: rgba(34, 197, 94, 0.1);
  border: 1px solid rgba(34, 197, 94, 0.3);
  color: #22c55e;
}

/* Yellow - Medium CO2 (10-50g) */
.co2-badge-yellow {
  background: rgba(250, 204, 21, 0.1);
  border: 1px solid rgba(250, 204, 21, 0.3);
  color: #facc15;
}

/* Red - High CO2 (> 50g) */
.co2-badge-red {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: #ef4444;
}
```

**Icons:**
```tsx
// Use nature-themed icons
🌱 - Low emissions
🌿 - Medium emissions
🔥 - High emissions
🌳 - Trees saved
🚗 - Driving equivalent
📱 - Phone charge equivalent
♻️ - Eco mode active
🏆 - Sustainability champion
```

---

## 📊 Phase 5: Analytics & Reporting (3-4 days)

### 5.1 CO2 Analytics Dashboard

**New page: `/app/analytics/sustainability/page.tsx`**

**Features:**
- Total CO2 emissions (current period)
- CO2 savings vs baseline
- Trend chart (daily/weekly/monthly)
- Provider comparison (which provider is greenest?)
- Model comparison (which model is most efficient?)
- Team leaderboard
- Downloadable sustainability report

### 5.2 Reporting Features

**Generate PDF/CSV Reports:**
```typescript
// Sustainability Report Generator
interface SustainabilityReport {
  period: { start: Date; end: Date };
  totalQueries: number;
  totalTokens: number;
  totalCo2Grams: number;
  co2SavedGrams: number;
  equivalents: {
    treesPlanted: number;
    kmDriving: number;
    phoneCharges: number;
  };
  providerBreakdown: { provider: string; co2: number }[];
  recommendations: string[];
}

// Export formats
async generatePdfReport(report: SustainabilityReport): Promise<Buffer>
async generateCsvReport(report: SustainabilityReport): Promise<string>
```

### 5.3 Email Notifications

**Weekly sustainability digest:**
```typescript
// Email template: "Your AI Sustainability Report"
- Total CO2 this week
- Comparison to last week (+15% or -10%)
- Your rank in organization
- Eco-tip of the week
- Sustainability badge earned
```

---

## 🎮 Phase 6: Gamification & Achievements (2-3 days)

### 6.1 Sustainability Badges

**Badge System:**
```typescript
interface SustainabilityBadge {
  id: string;
  name: string;
  description: string;
  icon: string;
  criteria: {
    type: 'co2_saved' | 'streak' | 'eco_model_usage' | 'team_leader';
    threshold: number;
  };
}

// Example badges
const badges = [
  {
    name: "Carbon Warrior",
    description: "Saved 1kg CO2 in a month",
    icon: "🌍",
    criteria: { type: 'co2_saved', threshold: 1000 },
  },
  {
    name: "Green Streak",
    description: "Used eco-friendly models for 7 days straight",
    icon: "🔥",
    criteria: { type: 'streak', threshold: 7 },
  },
  {
    name: "Team Champion",
    description: "Lowest CO2 in your organization",
    icon: "🏆",
    criteria: { type: 'team_leader', threshold: 1 },
  },
];
```

### 6.2 Eco Mode

**Auto-select greenest model:**
```typescript
interface EcoModeSettings {
  enabled: boolean;
  preferenceLevel: 'strict' | 'balanced' | 'performance';
  maxCo2PerQuery: number; // grams
  alertOnThreshold: boolean;
}

// When eco mode is enabled:
// 1. Suggest Gemini Flash over GPT-4 for simple queries
// 2. Prefer Claude Haiku for code generation
// 3. Show CO2 impact before sending query
```

---

## 🧪 Phase 7: Testing (3-4 days)

### 7.1 Unit Tests

**Test CO2 calculations:**
```typescript
// /lib/services/__tests__/co2-calculation.service.test.ts
describe('Co2CalculationService', () => {
  test('calculates CO2 for GPT-4 query correctly', async () => {
    const result = await service.calculateCo2({
      provider: 'openai',
      model: 'gpt-4',
      promptTokens: 1000,
      completionTokens: 500,
    });

    expect(result.co2EmissionsGrams).toBeGreaterThan(0);
    expect(result.energyConsumptionKwh).toBeCloseTo(0.000375, 6);
  });

  test('calculates savings vs baseline', async () => {
    // Compare GPT-4 vs GPT-3.5
    const savings = await service.calculateSavings(gpt35Result, gpt4Result);
    expect(savings).toBeGreaterThan(0);
  });
});
```

### 7.2 Integration Tests

**Test end-to-end CO2 tracking:**
```typescript
// Test that CO2 is calculated and stored with each query
describe('CO2 Tracking Integration', () => {
  test('stores CO2 data when making AI query', async () => {
    const response = await makeAiQuery({
      provider: 'openai',
      model: 'gpt-4',
      prompt: 'Hello',
    });

    const usage = await prisma.apiUsage.findFirst({
      where: { id: response.usageId },
    });

    expect(usage.co2EmissionsGrams).toBeGreaterThan(0);
    expect(usage.energyConsumptionKwh).toBeGreaterThan(0);
  });
});
```

### 7.3 Accuracy Validation

**Validate against known benchmarks:**
```typescript
// Compare our calculations with ML CO2 Impact calculator
// Ensure < 10% variance from industry standards
```

---

## 🚀 Phase 8: Deployment & Monitoring (2 days)

### 8.1 Database Migration

```bash
# Production migration
npx prisma migrate deploy

# Backfill existing data with CO2 calculations
npm run scripts:backfill-co2-data
```

### 8.2 Monitoring

**Add analytics tracking:**
```typescript
// Track CO2 feature usage
analytics.track('co2_viewed', { level: 'user', period: 'month' });
analytics.track('co2_report_downloaded', { format: 'pdf' });
analytics.track('eco_mode_enabled', { userId });
```

### 8.3 Feature Flags

```typescript
// Gradual rollout
const featureFlags = {
  co2_tracking_enabled: true,
  co2_leaderboard_enabled: false, // Phase 2
  eco_mode_enabled: false, // Phase 2
};
```

---

## 📈 Success Metrics

### KPIs to Track:
- ✅ **Adoption Rate**: % of users viewing CO2 data
- ✅ **Engagement**: Avg time spent on sustainability pages
- ✅ **Behavior Change**: % increase in eco-friendly model usage
- ✅ **Retention**: Impact on user retention/satisfaction
- ✅ **Marketing**: Mentions of sustainability feature in sales calls

### Target Metrics (3 months post-launch):
- 60% of active users view CO2 data monthly
- 30% enable eco mode
- 25% reduction in average CO2 per query
- 10% increase in user satisfaction scores
- 5+ enterprise clients cite sustainability as decision factor

---

## 🗂️ File Structure

```
/lib/services/
  ├── co2-calculation.service.ts       (Core calculation logic)
  ├── co2-aggregation.service.ts       (Aggregation & analytics)
  └── co2-benchmark.service.ts         (Benchmark data management)

/lib/types/
  └── co2.types.ts                      (TypeScript interfaces)

/app/api/co2/
  ├── route.ts                          (Get CO2 stats)
  ├── compare/route.ts                  (Compare models/providers)
  ├── leaderboard/route.ts              (Get leaderboard)
  └── benchmarks/route.ts               (Manage benchmarks)

/components/co2/
  ├── Co2Badge.tsx                      (Query-level badge)
  ├── Co2Widget.tsx                     (Dashboard widget)
  ├── Co2Chart.tsx                      (Analytics chart)
  ├── Co2Comparison.tsx                 (Model comparison)
  ├── Co2Leaderboard.tsx                (Gamification)
  └── Co2Equivalents.tsx                (Trees, km, etc.)

/app/analytics/sustainability/
  └── page.tsx                          (Full analytics page)

/app/settings/sustainability/
  └── page.tsx                          (Sustainability settings)

/prisma/
  ├── migrations/                       (CO2 schema migrations)
  └── seeds/co2-benchmarks.ts           (Seed benchmark data)

/scripts/
  └── backfill-co2-data.ts              (Backfill historical data)

/docs/
  └── co2-methodology.md                (Document calculation methodology)
```

---

## 🎯 Implementation Priorities

### Phase 1: MVP (Week 1-2)
✅ **Must Have:**
- CO2 calculation service
- Database schema
- Basic API endpoints
- CO2Badge component (query-level)
- Co2Widget component (dashboard)
- Display on AIOptimise chat

### Phase 2: Analytics (Week 3)
✅ **Should Have:**
- Aggregation service
- CO2 analytics dashboard
- Charts and visualizations
- Organization-level tracking
- Thread-level tracking

### Phase 3: Gamification (Week 4)
✅ **Nice to Have:**
- Leaderboard
- Badges & achievements
- Eco mode
- Sustainability reports
- Email notifications

---

## 🔧 Technical Considerations

### 1. Performance Optimization
- **Caching**: Cache benchmark data (Redis)
- **Aggregation**: Run daily cron jobs for Co2Analytics
- **Indexing**: Index co2EmissionsGrams for fast queries

### 2. Data Accuracy
- **Regular Updates**: Update benchmark data quarterly
- **Provider APIs**: Use official data when available
- **Transparency**: Document methodology in UI

### 3. Scalability
- **Batch Processing**: Aggregate CO2 data in background jobs
- **Query Optimization**: Use Co2Analytics table for fast dashboard loads
- **Rate Limiting**: Prevent excessive CO2 report generation

### 4. Privacy
- **Anonymization**: Leaderboard shows usernames only (not full details)
- **Opt-out**: Allow users to hide from leaderboard
- **Compliance**: Ensure CO2 data doesn't expose sensitive usage patterns

---

## 📚 Resources & References

### Industry Standards
- [ML CO2 Impact](https://mlco2.github.io/impact/) - Carbon footprint calculator for ML
- [Green Software Foundation](https://greensoftware.foundation/) - Best practices
- [CodeCarbon](https://codecarbon.io/) - Open source CO2 tracking library

### Academic Research
- "Energy and Policy Considerations for Deep Learning in NLP" (ACL 2019)
- "Carbon Emissions and Large Neural Network Training" (arXiv 2021)

### Provider Documentation
- [Google Cloud Carbon Footprint](https://cloud.google.com/carbon-footprint)
- [AWS Customer Carbon Footprint Tool](https://aws.amazon.com/aws-cost-management/aws-customer-carbon-footprint-tool/)
- [Azure Emissions Impact Dashboard](https://www.microsoft.com/en-us/sustainability/emissions-impact-dashboard)

### Competitive Analysis
- **Uber**: Shows CO2 saved vs driving
- **Spotify**: Shows CO2 impact of streaming
- **Google Flights**: Shows CO2 per flight
- **Ecosia**: Plants trees based on searches

---

## ✅ Acceptance Criteria

### Feature Complete When:
- [x] CO2 displayed on every AI query
- [x] CO2 visible at query, thread, user, and company levels
- [x] CO2 calculations based on global standards
- [x] Dashboard widgets show total CO2 and savings
- [x] Analytics page with charts and comparisons
- [x] Model/provider comparison shows greenest options
- [x] Leaderboard gamifies sustainable usage
- [x] Eco mode auto-selects efficient models
- [x] Sustainability reports exportable (PDF/CSV)
- [x] Documentation explains methodology
- [x] Unit tests achieve >80% coverage
- [x] Integration tests validate end-to-end flow

---

## 🚨 Potential Challenges & Mitigations

| Challenge | Risk Level | Mitigation |
|-----------|------------|------------|
| Inaccurate benchmark data | High | Use multiple sources, update quarterly, show ranges |
| Provider API changes | Medium | Abstract provider logic, monitor for breaking changes |
| Performance impact | Medium | Use caching, background jobs, indexed queries |
| User confusion | Medium | Clear documentation, tooltips, onboarding |
| Gaming the system | Low | Audit suspicious patterns, rate limits |

---

## 🎉 Marketing & Communications

### Launch Announcement:
**"Introducing AI Sustainability Tracking"**
- Blog post explaining feature
- Email to all users
- Social media campaign (#GreenAI)
- Press release to tech media

### Sales Enablement:
- One-pager for sales team
- Demo video (2 min)
- ROI calculator (CO2 + cost savings)
- Enterprise sustainability case study

### User Education:
- In-app tutorial
- Help center articles
- Webinar on sustainable AI usage
- Monthly sustainability tips

---

## 📅 Timeline Summary

| Phase | Duration | Deliverables |
|-------|----------|--------------|
| Research | 3-5 days | Standards, benchmarks, methodology |
| Database | 2-3 days | Schema, migrations, seed data |
| Backend | 5-7 days | Services, APIs, real-time integration |
| Frontend | 5-7 days | Components, dashboards, settings |
| Analytics | 3-4 days | Charts, reports, aggregation |
| Gamification | 2-3 days | Badges, leaderboard, eco mode |
| Testing | 3-4 days | Unit, integration, accuracy tests |
| Deployment | 2 days | Migration, monitoring, rollout |

**Total Estimated Time: 25-35 days (3.5-5 weeks)**

---

## 🏁 Next Steps

1. **Review & Approve** this plan
2. **Prioritize phases** (MVP first or full feature?)
3. **Assign resources** (who will work on this?)
4. **Set milestones** (weekly check-ins)
5. **Begin Phase 1** (Research & Standards)

---

**Questions or concerns?** Let's discuss and refine this plan before implementation!
