// E2E Tests: Settings Management
import { test, expect } from '@playwright/test'

test.describe('Settings Management', () => {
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

    test('should navigate to settings page', async ({ page }) => {
        await page.click('a[href="/settings"]')
        await expect(page).toHaveURL('/settings')
        await expect(page.locator('h1')).toContainText('Settings')
    })

    test('should display user profile information', async ({ page }) => {
        await page.goto('/settings')

        // Check for profile section
        await expect(page.getByText('Profile')).toBeVisible()
        await expect(page.locator('input[name="name"]')).toBeVisible()
        await expect(page.locator('input[name="email"]')).toBeVisible()
    })

    test('should update user name', async ({ page }) => {
        await page.goto('/settings')

        const nameInput = page.locator('input[name="name"]')
        await nameInput.fill('Updated Test User')

        await page.click('button:has-text("Save Changes")')

        // Wait for success message
        await expect(page.getByText(/saved|updated/i)).toBeVisible()
    })

    test('should display notification preferences', async ({ page }) => {
        await page.goto('/settings')

        // Check for notifications section
        await expect(page.getByText(/notification/i)).toBeVisible()

        // Toggle notifications
        const notificationToggle = page.locator('input[type="checkbox"]').first()
        await notificationToggle.click()

        // Should persist the change
        await page.reload()
        await expect(notificationToggle).toBeChecked()
    })

    test('should display API configuration section', async ({ page }) => {
        await page.goto('/settings')

        await expect(page.getByText(/api/i)).toBeVisible()
        await expect(page.getByText(/configuration/i)).toBeVisible()
    })

    test('should allow changing theme', async ({ page }) => {
        await page.goto('/settings')

        // Click theme toggle (dark/light mode)
        const themeToggle = page.getByRole('button', { name: /theme|dark|light/i })
        if (await themeToggle.isVisible()) {
            await themeToggle.click()

            // Verify theme changed (check for dark class or similar)
            const html = page.locator('html')
            const hasTheme = await html.evaluate(el =>
                el.classList.contains('dark') || el.classList.contains('light')
            )
            expect(hasTheme).toBeTruthy()
        }
    })

    test('should validate email format', async ({ page }) => {
        await page.goto('/settings')

        const emailInput = page.locator('input[name="email"]')
        await emailInput.fill('invalid-email')

        await page.click('button:has-text("Save Changes")')

        // Should show validation error
        await expect(page.getByText(/invalid|valid email/i)).toBeVisible()
    })

    test('should have working navigation tabs', async ({ page }) => {
        await page.goto('/settings')

        // Click through different settings tabs if they exist
        const tabs = page.locator('[role="tab"]')
        const tabCount = await tabs.count()

        if (tabCount > 0) {
            for (let i = 0; i < Math.min(tabCount, 3); i++) {
                await tabs.nth(i).click()
                await page.waitForTimeout(300) // Wait for tab transition
            }
        }
    })
})
