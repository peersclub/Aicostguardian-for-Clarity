import { test, expect } from '@playwright/test'

test.describe('Authentication Flow', () => {
    test.beforeEach(async ({ page }) => {
        // Capture console logs
        page.on('console', msg => console.log(`BROWSER LOG: ${msg.text()}`));
        page.on('pageerror', err => console.log(`BROWSER ERROR: ${err}`));
        page.on('requestfailed', req => console.log(`REQUEST FAILED: ${req.url()} - ${req.failure()?.errorText}`));

        await page.goto('/auth/signin')
        await expect(page).toHaveURL(/.*\/auth\/signin/)
    })

    test('should allow signin with valid credentials', async ({ page }) => {
        await page.goto('/auth/signin')

        // Click "Use Demo Account" button if it exists
        const demoBtn = page.locator('button:has-text("Use Demo Account")');
        if (await demoBtn.isVisible()) {
            await demoBtn.click();
        }

        // Wait for form to be visible
        await page.waitForSelector('input[type="email"]');

        // Fill in credentials
        await page.fill('input[type="email"]', 'demo@example.com')
        await page.fill('input[type="password"]', 'demo123')

        // Submit form
        await page.click('button[type="submit"]')

        // Should redirect to dashboard
        await page.waitForURL('/dashboard', { timeout: 10000 })
        await page.waitForLoadState('networkidle');

        // Verify we're on the dashboard
        await expect(page.locator('h1')).toBeVisible()
    })

    test('should show error for invalid credentials', async ({ page }) => {
        await page.goto('/auth/signin')

        // Click "Use Demo Account" button if it exists
        const demoBtn = page.locator('button:has-text("Use Demo Account")');
        if (await demoBtn.isVisible()) {
            await demoBtn.click();
        }

        await page.fill('input[type="email"]', 'invalid@example.com')
        await page.fill('input[type="password"]', 'wrongpassword')

        await page.click('button[type="submit"]')

        // Should show error message
        await expect(page.locator('text=/Invalid.*credentials/i')).toBeVisible()
    })

    test('should allow user to sign out', async ({ page }) => {
        // Sign in first
        await page.goto('/auth/signin')

        // Click "Use Demo Account" button if it exists
        const demoBtn = page.locator('button:has-text("Use Demo Account")');
        if (await demoBtn.isVisible()) {
            await demoBtn.click();
        }

        await page.fill('input[type="email"]', 'demo@example.com')
        await page.fill('input[type="password"]', 'demo123')
        await page.click('button[type="submit"]')
        await page.waitForURL('/dashboard')

        // Click sign out button
        await page.click('button:has-text("Sign Out"), button:has-text("Logout")')

        // Should redirect to signin or home
        await expect(page).toHaveURL(/.*\/(auth\/signin|$)/)
    })
})

test.describe('Protected Routes', () => {
    test('should allow access to dashboard when authenticated', async ({ page }) => {
        // Sign in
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

        // Navigate to other protected routes
        await page.goto('/usage')
        await expect(page.locator('h1')).toBeVisible()

        await page.goto('/api-keys')
        await expect(page.locator('h1')).toBeVisible()
    })

    test('should maintain session across page navigations', async ({ page }) => {
        // Sign in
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

        // Navigate to different pages
        await page.goto('/usage')
        await page.goto('/analytics')
        await page.goto('/dashboard')

        // Should still be authenticated
        await expect(page.locator('text=Test User, text=demo@example')).toBeVisible()
    })
})
