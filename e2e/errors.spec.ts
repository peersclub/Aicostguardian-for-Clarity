// E2E Tests: Error Scenarios and Edge Cases
import { test, expect } from '@playwright/test'

test.describe('Error Handling', () => {
    test('should display 404 page for invalid routes', async ({ page }) => {
        await page.goto('/this-page-does-not-exist-12345')

        // Should show 404 error
        await expect(page.locator('h1, h2')).toContainText(/404|not found/i)

        // Should have link back to home/dashboard
        const backLink = page.getByRole('link', { name: /home|dashboard|back/i })
        await expect(backLink).toBeVisible()
    })

    test('should handle API errors gracefully', async ({ page }) => {
        // Login first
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

        // Simulate API error by going offline
        await page.context().setOffline(true)

        // Try to load a page that requires API
        await page.goto('/usage')

        // Should show error message
        await expect(page.getByText(/error|failed|retry/i)).toBeVisible()

        // Restore connection
        await page.context().setOffline(false)
    })

    test('should handle session expiration', async ({ page }) => {
        // Go to protected page without auth
        await page.goto('/dashboard')

        // Should redirect to signin
        await expect(page).toHaveURL(/signin|login/)
    })

    test('should show error for invalid API key creation', async ({ page }) => {
        // Login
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

        await page.goto('/api-keys')

        // Try to add key with invalid data
        await page.click('button:has-text("Add API Key")')
        await page.click('button:has-text("Save")') // Submit without filling

        // Should show validation error
        await expect(page.getByText(/required|invalid|error/i)).toBeVisible()
    })

    test('should recover from network errors', async ({ page }) => {
        // Login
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

        // Go offline
        await page.context().setOffline(true)
        await page.reload()

        // Should show offline indicator or error
        await expect(page.getByText(/offline|connection|network/i)).toBeVisible()

        // Go back online
        await page.context().setOffline(false)
        await page.reload()

        // Should recover
        await expect(page.getByText(/dashboard/i)).toBeVisible()
    })

    test('should handle concurrent requests', async ({ page }) => {
        // Login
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

        // Navigate quickly between pages (concurrent requests)
        await page.goto('/usage')
        await page.goto('/api-keys')
        await page.goto('/settings')
        await page.goto('/dashboard')

        // Should not crash, should show dashboard
        await expect(page.getByText(/dashboard|overview/i)).toBeVisible()
    })

    test('should display user-friendly error messages', async ({ page }) => {
        // Try invalid login to trigger error
        await page.goto('/auth/signin')

        // Click "Use Demo Account" button if it exists
        const demoBtn = page.locator('button:has-text("Use Demo Account")');
        if (await demoBtn.isVisible()) {
            await demoBtn.click();
        }

        await page.waitForSelector('input[type="email"]');
        await page.fill('input[type="email"]', 'invalid@example.com')
        await page.fill('input[type="password"]', 'wrongpassword')
        await page.click('button[type="submit"]')

        // Should show friendly error (not technical stacktrace)
        const errorText = await page.locator('[class*="error"], [role="alert"]').textContent()

        if (errorText) {
            expect(errorText).not.toContain('stack')
            expect(errorText).not.toContain('Error:')
            expect(errorText.length).toBeGreaterThan(0)
        }
    })
})
