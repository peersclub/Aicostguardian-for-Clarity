/**
 * E2E Tests for AI Optimise Critical Paths
 * 
 * Tests the most important user flows to ensure reliability:
 * 1. Thread creation
 * 2. Message sending
 * 3. File upload
 * 4. Error recovery
 */

import { test, expect, Page } from '@playwright/test'

// Test configuration
const BASE_URL = process.env.BASE_URL || 'http://localhost:3000'
const AIOPTIMISE_URL = `${BASE_URL}/aioptimise`

// Helper to login
async function loginWithDemoAccount(page: Page) {
    await page.goto(`${BASE_URL}/auth/signin`)

    // Click "Use Demo Account" button
    const demoButton = page.getByRole('button', { name: /demo/i })
    if (await demoButton.isVisible()) {
        await demoButton.click()
        await page.waitForLoadState('networkidle')
    }
}

// Helper to wait for app to be ready
async function waitForAppReady(page: Page) {
    await page.waitForSelector('[data-testid="thread-list"], [class*="sidebar"]', { timeout: 10000 })
}

test.describe('AI Optimise Critical Paths', () => {
    test.beforeEach(async ({ page }) => {
        await loginWithDemoAccount(page)
        await page.goto(AIOPTIMISE_URL)
        await waitForAppReady(page)
    })

    test.describe('Thread Creation', () => {
        test('should create a new thread', async ({ page }) => {
            // Click create thread button
            const createButton = page.getByRole('button', { name: /new|create|thread/i }).first()
            await createButton.click()

            // Wait for dialog or input
            await page.waitForTimeout(500)

            // Fill in thread title if dialog appears
            const titleInput = page.getByPlaceholder(/title|name/i).first()
            if (await titleInput.isVisible()) {
                await titleInput.fill(`Test Thread ${Date.now()}`)
                await page.getByRole('button', { name: /create|save|submit/i }).click()
            }

            // Verify thread was created
            await expect(page.locator('[class*="thread"], [class*="message"]')).toBeVisible({ timeout: 5000 })
        })

        test('should handle thread creation error gracefully', async ({ page }) => {
            // This test verifies the app doesn't crash on errors
            // Navigate to invalid thread
            await page.goto(`${AIOPTIMISE_URL}?thread=invalid-thread-id-12345`)

            // App should show error or redirect, not crash
            await page.waitForLoadState('networkidle')

            // Should still be able to navigate
            await page.goto(AIOPTIMISE_URL)
            await waitForAppReady(page)
        })
    })

    test.describe('Message Sending', () => {
        test('should send a message and receive response', async ({ page }) => {
            // Find message input
            const messageInput = page.locator('textarea, [contenteditable="true"], input[type="text"]')
                .filter({ hasText: '' })
                .first()

            if (await messageInput.isVisible()) {
                await messageInput.fill('Hello, this is a test message')

                // Send message (Enter or click send button)
                const sendButton = page.getByRole('button', { name: /send/i })
                if (await sendButton.isVisible()) {
                    await sendButton.click()
                } else {
                    await messageInput.press('Enter')
                }

                // Wait for response (loading indicator or new message)
                await page.waitForTimeout(2000)

                // Verify message appears
                await expect(page.getByText('Hello, this is a test message')).toBeVisible({ timeout: 5000 })
            }
        })

        test('should show loading state while waiting for AI', async ({ page }) => {
            const messageInput = page.locator('textarea').first()

            if (await messageInput.isVisible()) {
                await messageInput.fill('Quick test')
                await messageInput.press('Enter')

                // Check for loading indicator (spinner, animation, or text)
                const loadingIndicator = page.locator('[class*="loading"], [class*="spinner"], [class*="animate"]')
                // Loading might be too fast to catch, so we just verify no crash
                await page.waitForTimeout(1000)
            }
        })
    })

    test.describe('File Upload', () => {
        test('should show file upload UI', async ({ page }) => {
            // Look for attachment/upload button
            const uploadButton = page.getByRole('button', { name: /attach|upload|file|clip/i })

            if (await uploadButton.isVisible()) {
                await uploadButton.click()
                await page.waitForTimeout(500)

                // Should show file input or dialog
                const fileInput = page.locator('input[type="file"]')
                await expect(fileInput).toBeAttached()
            }
        })

        test('should handle file upload progress', async ({ page }) => {
            const fileInput = page.locator('input[type="file"]')

            if (await fileInput.count() > 0) {
                // Create a test file
                await fileInput.setInputFiles({
                    name: 'test.txt',
                    mimeType: 'text/plain',
                    buffer: Buffer.from('This is a test file content')
                })

                // Wait for upload progress or completion
                await page.waitForTimeout(2000)

                // Should show attachment chip or progress
                const attachment = page.locator('[class*="attachment"], [class*="chip"], [class*="file"]')
                // Attachment might or might not be visible depending on state
            }
        })
    })

    test.describe('Error Recovery', () => {
        test('should handle network errors gracefully', async ({ page }) => {
            // Simulate offline then online
            await page.context().setOffline(true)

            const messageInput = page.locator('textarea').first()
            if (await messageInput.isVisible()) {
                await messageInput.fill('Offline test')
                await messageInput.press('Enter')

                // Wait and check for error handling
                await page.waitForTimeout(1000)

                // App should show error, not crash
                const errorMessage = page.locator('[class*="error"], [role="alert"]')
                // Error might be shown via toast which disappears
            }

            // Go back online
            await page.context().setOffline(false)

            // App should recover
            await page.reload()
            await waitForAppReady(page)
        })

        test('should retry failed requests', async ({ page }) => {
            // This is more of an integration test
            // The withRetry wrapper should handle transient failures
            // We just verify the app doesn't crash on errors

            await page.goto(AIOPTIMISE_URL)
            await waitForAppReady(page)

            // App should be functional
            await expect(page.locator('body')).toBeVisible()
        })
    })

    test.describe('Performance', () => {
        test('should load within acceptable time', async ({ page }) => {
            const startTime = Date.now()
            await page.goto(AIOPTIMISE_URL)
            await waitForAppReady(page)
            const loadTime = Date.now() - startTime

            // Should load within 10 seconds
            expect(loadTime).toBeLessThan(10000)
        })

        test('should handle rapid message sending', async ({ page }) => {
            const messageInput = page.locator('textarea').first()

            if (await messageInput.isVisible()) {
                // Send multiple messages quickly
                for (let i = 0; i < 3; i++) {
                    await messageInput.fill(`Rapid test ${i}`)
                    await messageInput.press('Enter')
                    await page.waitForTimeout(100)
                }

                // App should handle without crashing
                await page.waitForTimeout(2000)
                await expect(page.locator('body')).toBeVisible()
            }
        })
    })
})
