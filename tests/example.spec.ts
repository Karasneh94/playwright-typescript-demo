import { test, expect } from '@playwright/test';

test.describe('Basic Web Automation Demo', () => {
  test('homepage navigation and docs', async ({ page }) => {
    await page.goto('https://playwright.dev');
    
    // Check page title
    await expect(page).toHaveTitle(/Playwright/);
    
    // Navigate to docs
    await page.getByRole('link', { name: 'Docs' }).first().click();
    await expect(page).toHaveURL(/.*docs/);
    
    // Check docs page loaded
    await expect(page.getByRole('heading', { name: 'Installation' })).toBeVisible({ timeout: 10000 });
  });

  test('simple website interaction', async ({ page }) => {
    await page.goto('https://httpbin.org/');
    
    // Check title
    await expect(page).toHaveTitle(/httpbin/);
    
    // Click on a link
    await page.getByRole('link', { name: 'HTTP Methods' }).click();
    
    // Verify navigation
    await expect(page).toHaveURL(/.*httpbin.org/);
  });
});