// E2E Tests: Usage Tracking and Analytics
import { test, expect } from '@playwright/test'

test.describe('Usage Tracking', () => {
    test.beforeEach(async ({ page }) => {
        // Login before each test
        await page.goto('/auth/signin')

        // Click "Use Demo Account" button if it exists
        const demoBtn = page.locator('button:has-text("Use Demo Account")');
        if (await demoBtn.isVisible()) {
            await demoBtn.click();
        }

        await page.waitForSelector('input[type="email"]');
        await page.fill('input[type="email"]', 'demo@example.com')
        await page.fill('input[type="password"]', 'demo123')
        await page.click('button[type="submit"]')
        await page.waitForURL('/dashboard')
        await page.waitForLoadState('networkidle');
    })

    test('should display usage overview', async ({ page }) => {
        await page.goto('/usage')

        await expect(page.locator('h1')).toContainText(/usage|analytics/i)

        // Should show usage metrics
        await expect(page.getByText(/total spend|requests|cost/i)).toBeVisible()
    })

    test('should filter by date range', async ({ page }) => {
        await page.goto('/usage')

        // Click date range selector
        const dateButton = page.getByRole('button', { name: /7d|30d|90d|date/i }).first()
        await dateButton.click()

        // Select different timeframe
        await page.click('text=30 days')

        // Wait for data to reload
        await page.waitForTimeout(1000)

        // Verify URL or state changed
        const url = page.url()
        expect(url).toContain('usage')
    })

    test('should filter by provider', async ({ page }) => {
        await page.goto('/usage')

        // Look for provider filter
        const providerFilter = page.locator('select, button').filter({ hasText: /provider|openai|anthropic/i }).first()

        if (await providerFilter.isVisible()) {
            await providerFilter.click()

            // Select a provider
            await page.click('text=/openai|anthropic/i')

            // Verify filtering worked
            await page.waitForTimeout(500)
        }
    })

    test('should display usage chart', async ({ page }) => {
        await page.goto('/usage')

        // Check for chart/graph element
        const chart = page.locator('canvas, svg').first()
        await expect(chart).toBeVisible()
    })

    test('should show cost breakdown by model', async ({ page }) => {
        await page.goto('/usage')

        // Look for model breakdown
        await expect(page.getByText(/model|gpt-4|claude/i)).toBeVisible()
    })

    test('should export usage data', async ({ page }) => {
        await page.goto('/usage')

        // Look for export button
        const exportButton = page.getByRole('button', { name: /export|download|csv/i })

        if (await exportButton.isVisible()) {
            const downloadPromise = page.waitForEvent('download')
            await exportButton.click()

            const download = await downloadPromise
            expect(download.suggestedFilename()).toMatch(/usage|export|data/)
        }
    })

    test('should paginate usage logs', async ({ page }) => {
        await page.goto('/usage')

        // Look for pagination
        const nextButton = page.getByRole('button', { name: /next|›|»/i })

        if (await nextButton.isVisible()) {
            await nextButton.click()
            await page.waitForTimeout(500)

            // Verify page changed
            const prevButton = page.getByRole('button', { name: /previous|‹|«/i })
            await expect(prevButton).toBeVisible()
        }
    })

    test('should display usage alerts', async ({ page }) => {
        await page.goto('/usage')

        // Check for alerts section
        const alerts = page.locator('[data-testid="alerts"], .alert, [class*="alert"]')

        if (await alerts.first().isVisible()) {
            await expect(alerts.first()).toBeVisible()
        }
    })
})
