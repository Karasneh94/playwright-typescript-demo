import { test, expect } from '@playwright/test';

test.describe('Form Interactions Demo', () => {
  test('contact form on test site', async ({ page }) => {
    await page.goto('https://the-internet.herokuapp.com/login');
    
    // Fill out login form (this site has working forms)
    await page.getByLabel('Username').fill('tomsmith');
    await page.getByLabel('Password').fill('SuperSecretPassword!');
    
    // Submit form
    await page.getByRole('button', { name: 'Login' }).click();
    
    // Verify success message
    await expect(page.locator('.flash.success')).toBeVisible();
    await expect(page.locator('.flash.success')).toContainText('You logged into a secure area!');
  });

  test('file upload test', async ({ page }) => {
    await page.goto('https://the-internet.herokuapp.com/upload');
    
    // Create a test file
    const fileContent = 'This is a test file for Playwright demo';
    
    // Upload file
    await page.setInputFiles('#file-upload', {
      name: 'test-file.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from(fileContent)
    });
    
    // Click upload button
    await page.click('#file-submit');
    
    // Verify file was uploaded
    await expect(page.locator('#uploaded-files')).toContainText('test-file.txt');
  });
});