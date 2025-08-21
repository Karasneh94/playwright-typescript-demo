import { test, expect } from '@playwright/test';

test.describe('Visual Testing Demo', () => {
  test('homepage visual comparison', async ({ page }) => {
    await page.goto('https://playwright.dev');

    // Wait for page to load completely
    await page.waitForLoadState('networkidle');

    // Full page screenshot (will generate baseline on first run)
    await expect(page).toHaveScreenshot('homepage-full.png', {
      fullPage: true,
      threshold: 0.3  // Allow some differences for dynamic content
    });
  });

  test('responsive design check', async ({ page }) => {
    await page.goto('https://playwright.dev');
    await page.waitForLoadState('networkidle');

    // Desktop view
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect.soft(page).toHaveScreenshot('desktop-view.png', { threshold: 0.3 });

    // Mobile view  
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page).toHaveScreenshot('mobile-view.png', { threshold: 0.3 });

    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page).toHaveScreenshot('tablet-view.png', { threshold: 0.3 });
  });
});

//npx playwright test -g "responsive design check"
//npm run test:email   