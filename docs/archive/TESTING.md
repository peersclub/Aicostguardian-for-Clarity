# Testing Infrastructure

This project uses a comprehensive testing strategy with multiple tools:

## Testing Stack

- **Jest** - Unit and integration tests
- **React Testing Library** - Component tests
- **Playwright** - End-to-end browser tests
- **MSW (Mock Service Worker) v1.3.2** - API mocking (stable Jest compatibility)
- **whatwg-fetch** - Fetch API polyfill for MSW

## Running Tests

### Unit & Integration Tests
```bash
# Run all Jest tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### End-to-End Tests
```bash
# Run Playwright tests (headless)
npx playwright test

# Run Playwright tests (headed mode - see browser)
npx playwright test --headed

# Run specific test file
npx playwright test e2e/dashboard.spec.ts

# Open Playwright UI mode
npx playwright test --ui
```

## Test Structure

```
__tests__/
├── components/       # Component tests
├── hooks/           # Hook integration tests
├── lib/             # Unit tests for utilities
├── mocks/           # MSW API mocks
│   ├── handlers.ts  # Mock API handlers
│   └── server.ts    # MSW server setup
└── utils/           # Test utilities
    └── test-utils.tsx  # Custom render with providers

e2e/
└── dashboard.spec.ts  # E2E browser tests
```

## Example Tests

### Unit Test Example

Testing utility functions with comprehensive coverage:

```typescript
// __tests__/lib/encryption.test.ts
import { encrypt, decrypt, hash, generateSecureToken } from '@/lib/encryption'

describe('Encryption', () => {
    describe('encrypt and decrypt', () => {
        it('should encrypt and decrypt text correctly', () => {
            const text = 'Hello, World!'
            const encrypted = encrypt(text)
            const decrypted = decrypt(encrypted)
            
            expect(encrypted).not.toBe(text)
            expect(decrypted).toBe(text)
        })

        it('should throw error for empty text', () => {
            expect(() => encrypt('')).toThrow('Text to encrypt cannot be empty')
        })
    })

    describe('hash', () => {
        it('should generate consistent hash for same input', () => {
            const data = 'test-data'
            const hash1 = hash(data)
            const hash2 = hash(data)
            
            expect(hash1).toBe(hash2)
            expect(hash1).toHaveLength(64) // SHA-256 produces 64 char hex
        })
    })

    describe('generateSecureToken', () => {
        it('should generate tokens of specified length', () => {
            const token = generateSecureToken(32)
            expect(token).toHaveLength(64) // 32 bytes = 64 hex chars
        })
    })
})
```

### Component Test Example

Testing React components with providers:

```typescript
// __tests__/components/DashboardOverview.test.tsx
import { screen } from '@testing-library/react'
import { render } from '../utils/test-utils'
import { DashboardOverview } from '@/components/dashboard/DashboardOverview'

// Mock framer-motion to avoid animation issues
jest.mock('framer-motion', () => ({
    motion: {
        div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    },
}))

describe('DashboardOverview', () => {
    const mockMetrics = {
        totalSpend: 12450,
        spendChange: 12.5,
        activeUsers: 127,
        userChange: 15.7,
        costPerUser: 98.03,
        costPerUserChange: -3.2,
        roi: 3.2,
        roiChange: 5.1,
    }

    it('should render executive metrics', () => {
        render(
            <DashboardOverview
                executiveMetrics={mockMetrics}
                co2Saved={245}
                businessInsights={[]}
                providers={[]}
                departments={[]}
            />
        )

        expect(screen.getByText('Total Spend')).toBeInTheDocument()
        expect(screen.getByText('$12,450')).toBeInTheDocument()
        expect(screen.getByText('AI ROI')).toBeInTheDocument()
        expect(screen.getByText('3.2x')).toBeInTheDocument()
    })
})
```

### Integration Test with MSW

Testing API integration with mock service worker:

```typescript
// __tests__/lib/api-client.test.ts
import { ApiClient } from '@/lib/api-client'
import { server } from '../mocks/server'
import { rest } from 'msw'

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('ApiClient', () => {
    it('should fetch dashboard data successfully', async () => {
        const data = await ApiClient.getDashboardData()

        expect(data).toBeDefined()
        expect(data.executiveMetrics).toBeDefined()
        expect(data.executiveMetrics.totalSpend).toBe(12450)
    })

    it('should handle errors gracefully', async () => {
        // Override handler for this specific test
        server.use(
            rest.get('/api/dashboard/metrics', (req, res, ctx) => {
                return res(
                    ctx.status(500),
                    ctx.json({ error: 'Internal server error' })
                )
            })
        )

        await expect(ApiClient.getDashboardData()).rejects.toThrow()
    })
})
```

### MSW Handler Setup (v1.3.2)

Our mock handlers use MSW v1 API for Jest compatibility:

```typescript
// __tests__/mocks/handlers.ts
import { rest } from 'msw'

export const handlers = [
    // Dashboard metrics endpoint
    rest.get('/api/dashboard/metrics', (req, res, ctx) => {
        return res(ctx.json({
            executiveMetrics: {
                totalSpend: 12450,
                spendChange: 12.5,
                activeUsers: 127,
                userChange: 15.7,
                costPerUser: 98.03,
                costPerUserChange: -3.2,
                roi: 3.2,
                roiChange: 5.1,
            },
            businessInsights: [],
            // ... more mock data
        }))
    }),

    // API key status endpoint
    rest.get('/api/keys/status', (req, res, ctx) => {
        return res(ctx.json({
            hasKeys: true,
            providers: ['openai', 'anthropic'],
            missing: ['google'],
        }))
    }),

    // Create API key endpoint
    rest.post('/api/keys', async (req, res, ctx) => {
        const body = await req.json()
        return res(
            ctx.status(201),
            ctx.json({
                id: '2',
                name: body?.name || 'New Key',
                provider: body?.provider || 'openai',
                keyPreview: 'sk-...xyz789',
                createdAt: new Date().toISOString(),
            })
        )
    }),
]
```

### Hook Testing Example

```typescript
// __tests__/hooks/useDashboardData.test.tsx
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useDashboardData } from '@/hooks/useDashboardData'
import { server } from '../mocks/server'

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

function createWrapper() {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
    })
    return ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    )
}

describe('useDashboardData', () => {
    it('should fetch dashboard data successfully', async () => {
        const { result } = renderHook(() => useDashboardData(), {
            wrapper: createWrapper(),
        })

        expect(result.current.isLoading).toBe(true)
        
        await waitFor(() => expect(result.current.isSuccess).toBe(true))

        expect(result.current.data).toBeDefined()
        expect(result.current.data?.executiveMetrics.totalSpend).toBe(12450)
    })
})
```

## Writing Tests

### Unit Tests
```typescript
import { ApiClient } from '@/lib/api-client'

describe('ApiClient', () => {
  it('should fetch data', async () => {
    const data = await ApiClient.getDashboardData()
    expect(data).toBeDefined()
  })
})
```

### Component Tests
```typescript
import { render, screen } from '../utils/test-utils'
import { Navigation } from '@/components/Navigation'

it('should render navigation', () => {
  render(<Navigation />)
  expect(screen.getByText('Dashboard')).toBeInTheDocument()
})
```

### E2E Tests
```typescript
import { test, expect } from '@playwright/test'

test('should load dashboard', async ({ page }) => {
  await page.goto('/dashboard')
  await expect(page.locator('h1')).toBeVisible()
})
```

## Test Coverage

Generate coverage reports with comprehensive metrics:

```bash
npm run test:coverage
```

**Current Coverage Highlights:**
- `lib/encryption.ts` - Comprehensive coverage of all security functions
- `lib/errors.ts` - All custom error classes tested
- `lib/utils.ts` - Utility functions fully covered
- `lib/api-client.ts` - API methods with MSW mocking
- `hooks/useDashboardData.tsx` - React Query hooks with async testing

**Coverage Report Location:**
- HTML Report: `coverage/lcov-report/index.html`
- Summary: Displayed in terminal after running coverage command

## Troubleshooting

### Common Issues

**Issue: "TextEncoder is not defined"**
- **Solution**: This was resolved by downgrading MSW to v1.3.2 and adding whatwg-fetch polyfill
- **Note**: MSW v2 had compatibility issues with Jest's jsdom environment

**Issue: Tests timing out**
- **Solution**: Ensure `retry: false` is set in QueryClient for tests
- **Example**:
  ```typescript
  const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } }
  })
  ```

**Issue: Component imports undefined**
- **Solution**: Check that components are exported correctly (named vs default exports)
- **Tip**: Use `export default` for page components, named exports for utilities

**Issue: MSW handlers not intercepting requests**
- **Solution**: Ensure server.listen() is called in beforeAll()
- **Verify**: Handlers use correct HTTP methods (rest.get, rest.post, etc.)
- **Check**: Request URLs match exactly (including query parameters)

### Best Practices

1. **Always mock external dependencies** (framer-motion, next/navigation, etc.)
2. **Use test-utils for consistent provider setup**
3. **Reset handlers after each test** with `server.resetHandlers()`
4. **Keep tests focused** - one assertion per test when possible
5. **Use descriptive test names** that explain the expected behavior
6. **Mock at the network layer** with MSW rather than mocking entire modules

### Debugging Tests

- **Jest**: Use `--verbose` flag or add `console.log` statements
- **Playwright**: Use `--headed` and `--debug` flags to step through tests

## Version Information

**Testing Stack:**
- Jest: v29+
- React Testing Library: Latest
- MSW: v1.3.2 (for Jest compatibility)
- Playwright: Latest (for E2E)
- whatwg-fetch: v3.6.20 (polyfill)

**Important**: We use MSW v1.3.2 instead of v2 for stable Jest integration. MSW v2 had polyfill compatibility issues with Jest's jsdom environment.

## CI/CD Integration

Tests are configured to run in CI environments with appropriate retry and parallelization settings.
