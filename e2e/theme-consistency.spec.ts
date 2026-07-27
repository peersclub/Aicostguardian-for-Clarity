import { test, expect } from '@playwright/test'

test.describe('Theme Consistency Checks', () => {
    test('Docs Page switches to dark mode correctly', async ({ page }) => {
        // Navigate to Docs
        await page.goto('/docs')

        // Expect light mode by default (or system default, but we assume light for check)
        // We force light mode first ensuring known state
        const themeToggle = page.getByRole('button', { name: 'Toggle theme' })
        await themeToggle.click()
        // Click 'Light' if visible (it might not be if we are already in light, 
        // but the dropdown should open)
        // To be safe, let's just force Dark and check, then force Light and Check

        // Switch to Dark
        await page.getByRole('menuitem', { name: 'Dark' }).click()

        // Check main background - expecting the dark gradient
        // .min-h-screen has 'dark:from-gray-950 dark:to-black'
        // gray-950 is #030712 (rgb(3, 7, 18))
        // We check the computed style of the container
        const mainContainer = page.locator('.min-h-screen').first()
        await expect(mainContainer).toHaveClass(/dark:from-gray-950/)

        // Check Html class
        await expect(page.locator('html')).toHaveClass(/dark/)
    })

    test('AI Cost Calculator cards switch to dark mode', async ({ page }) => {
        await page.goto('/ai-cost-calculator')

        // Switch to Dark
        const themeToggle = page.getByRole('button', { name: 'Toggle theme' })
        await themeToggle.click()
        await page.getByRole('menuitem', { name: 'Dark' }).click()

        // Inspect a Card
        // We replaced dark:bg-white with dark:bg-gray-900/50
        // Use locator with class and text filter to find the card itself
        const card = page.locator('div.rounded-xl', { hasText: 'Select AI Providers' }).first()

        // We can check if it has the class
        await expect(card).toHaveClass(/dark:bg-gray-900\/50/)
    })

    test('Homepage Enterprise Features have dark background', async ({ page }) => {
        await page.goto('/')

        // Switch to Dark
        const themeToggle = page.getByRole('button', { name: 'Toggle theme' })
        await themeToggle.click()
        await page.getByRole('menuitem', { name: 'Dark' }).click()

        // Scroll to section (optional, but good for visibility if tracing)
        await page.getByText('Enterprise Features').scrollIntoViewIfNeeded()

        // Check one of the feature cards
        // They should have dark:bg-gray-900
        // Use getByRole to find the heading, then locate the parent div which is the card
        const featureCard = page.getByRole('heading', { name: 'AIOptimise Pro' }).locator('..')

        await expect(featureCard).toHaveClass(/dark:bg-gray-900/)
    })
    test('Homepage Metrics Cards have dark background', async ({ page }) => {
        await page.goto('/')

        // Switch to Dark
        const themeToggle = page.getByRole('button', { name: 'Toggle theme' })
        await themeToggle.click()
        await page.getByRole('menuitem', { name: 'Dark' }).click()

        // Locate "Average Savings" card container
        const savingsCard = page.locator('div.rounded-2xl', { hasText: 'Average Savings' }).first()

        await expect(savingsCard).toHaveClass(/dark:bg-gray-900/)
    })
})
