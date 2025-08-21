import { test, expect } from '@playwright/test';

test.describe('Simple Working Tests', () => {
  test('basic navigation test', async ({ page }) => {
    await page.goto('https://example.com');
    await expect(page).toHaveTitle(/Example Domain/);
    await expect(page.getByText('Example Domain')).toBeVisible();
  });

  test('httpbin.org test', async ({ page }) => {
    await page.goto('https://httpbin.org/');
    await expect(page).toHaveTitle(/httpbin/);
    await expect(page.getByText('A simple HTTP Request & Response Service.')).toBeVisible();
  });

  test('basic form test', async ({ page }) => {
    await page.goto('https://the-internet.herokuapp.com/login');
    
    await page.fill('#username', 'tomsmith');
    await page.fill('#password', 'SuperSecretPassword!');
    await page.click('button[type="submit"]');
    
    await expect(page.locator('.flash.success')).toBeVisible();
  });
});