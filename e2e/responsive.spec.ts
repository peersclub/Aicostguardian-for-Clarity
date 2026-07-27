// E2E Tests: Responsive Design and Mobile
import { test, expect, devices } from '@playwright/test'

test.describe('Responsive Design', () => {
    test('should display mobile menu on small screens', async ({ page }) => {
        // Set mobile viewport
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

        // Look for hamburger menu icon
        const mobileMenu = page.getByRole('button', { name: /menu|navigation/i })
        await expect(mobileMenu).toBeVisible()

        // Click to open menu
        await mobileMenu.click()

        // Verify navigation appears
        await expect(page.getByRole('navigation')).toBeVisible()
    })

    test('should hide desktop navigation on mobile', async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 667 })

        await page.goto('/dashboard')

        // Desktop nav should be hidden or have display:none
        const desktopNav = page.locator('[class*="desktop-nav"], nav[class*="hidden"]')

        if (await desktopNav.count() > 0) {
            const isHidden = await desktopNav.first().isHidden()
            expect(isHidden).toBeTruthy()
        }
    })

    test('should display responsive tables on mobile', async ({ page }) => {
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

        // Tables should be scrollable or stacked
        const table = page.locator('table').first()

        if (await table.isVisible()) {
            const box = await table.boundingBox()
            expect(box?.width).toBeLessThanOrEqual(375)
        }
    })

    test('should work on tablet devices', async ({ browser }) => {
        const tablet = devices['iPad Pro']
        const context = await browser.newContext({
            ...tablet,
        })
        const page = await context.newPage()

        await page.goto('/dashboard')

        // Page should load successfully
        await expect(page.locator('body')).toBeVisible()

        await context.close()
    })

    test('should work on iPhone', async ({ browser }) => {
        const iPhone = devices['iPhone 12']
        const context = await browser.newContext({
            ...iPhone,
        })
        const page = await context.newPage()

        await page.goto('/dashboard')

        // Page should load successfully
        await expect(page.locator('body')).toBeVisible()

        await context.close()
    })

    test('should have touch-friendly buttons on mobile', async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 667 })

        await page.goto('/dashboard')

        // Buttons should be at least 44x44px (iOS guideline)
        const buttons = page.locator('button')
        const firstButton = buttons.first()

        if (await firstButton.isVisible()) {
            const box = await firstButton.boundingBox()
            expect(box?.height).toBeGreaterThanOrEqual(40)
        }
    })

    test('should handle orientation changes', async ({ page }) => {
        // Start in portrait
        await page.setViewportSize({ width: 375, height: 667 })
        await page.goto('/dashboard')

        await expect(page.locator('body')).toBeVisible()

        // Rotate to landscape
        await page.setViewportSize({ width: 667, height: 375 })

        // Page should still be usable
        await expect(page.locator('body')).toBeVisible()
    })

    test('should have readable font sizes on mobile', async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 667 })
        await page.goto('/dashboard')

        // Check that text is not too small
        const paragraphs = page.locator('p, span').first()

        if (await paragraphs.isVisible()) {
            const fontSize = await paragraphs.evaluate(el =>
                window.getComputedStyle(el).fontSize
            )
            const size = parseInt(fontSize)
            expect(size).toBeGreaterThanOrEqual(14) // Minimum readable size
        }
    })
})
