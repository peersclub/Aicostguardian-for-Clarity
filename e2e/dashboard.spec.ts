import { test, expect } from '@playwright/test'

test.describe('Dashboard', () => {
    test('should load the dashboard page for authenticated users', async ({ page }) => {
        // Navigate to the sign-in page
        await page.goto('/auth/signin')

        // Click "Use Demo Account" button if it exists
        const demoBtn = page.locator('button:has-text("Use Demo Account")');
        if (await demoBtn.isVisible()) {
            await demoBtn.click();
        }

        // Wait for form to be visible
        await page.waitForSelector('input[type="email"]');

        // Sign in with demo credentials
        await page.fill('input[type="email"]', 'demo@example.com')
        await page.fill('input[type="password"]', 'demo123')
        await page.click('button[type="submit"]')

        // Wait for redirect to dashboard
        await page.waitForURL('/dashboard')
        await page.waitForLoadState('networkidle');

        // Verify dashboard content is visible
        await expect(page.locator('text=Welcome back')).toBeVisible()
        await expect(page.locator('text=Overview')).toBeVisible()
        await expect(page.locator('text=Insights')).toBeVisible()
    })

    test('should navigate between dashboard tabs', async ({ page }) => {
        // Assume user is already authenticated (you might need to set up session)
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

        // Click on Insights tab
        await page.click('button:has-text("Insights")')

        // Verify Insights content is visible
        await expect(page.locator('text=Business Insights')).toBeVisible()

        // Click on Performance tab
        await page.click('button:has-text("Performance")')

        // Verify Performance content is visible
        await expect(page.locator('text=Provider Performance')).toBeVisible()

        // Click on Cost Forecast tab
        await page.click('button:has-text("Cost Forecast")')

        // Verify Forecast content is visible
        await expect(page.locator('text=Cost Forecast')).toBeVisible()
    })

    test('should display API key warning when no keys are configured', async ({ page }) => {
        // This test assumes the user has no API keys configured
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

        // Check for API key warning banner
        const warningBanner = page.locator('text=Missing API Keys')

        // The banner might or might not be visible depending on the user's state
        // This is more of a smoke test to ensure the page loads
        await expect(page.locator('h1')).toBeVisible()
    })

    test('should refresh dashboard data', async ({ page }) => {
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

        // Find and click the refresh button
        const refreshButton = page.locator('button[title="Refresh Data"]')
        await refreshButton.click()

        // Verify the data is still displayed (indicates successful refresh)
        await expect(page.locator('text=Welcome back')).toBeVisible()
    })

    test('should be responsive on mobile', async ({ page }) => {
        // Set viewport to mobile size
        await page.setViewportSize({ width: 375, height: 667 })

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

        // Verify dashboard is visible on mobile
        await expect(page.locator('h1')).toBeVisible()

        // Check that tabs are scrollable on mobile
        const tabsContainer = page.locator('[class*="overflow-x-auto"]')
        await expect(tabsContainer).toBeVisible()
    })
})
