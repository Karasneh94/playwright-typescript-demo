import { Page } from '@playwright/test';

export class TestHelpers {
  static async waitForLoadState(page: Page, timeout = 30000) {
    await page.waitForLoadState('networkidle', { timeout });
  }

  static async takeFullPageScreenshot(page: Page, name: string) {
    await page.screenshot({ 
      path: `screenshots/${name}.png`, 
      fullPage: true 
    });
  }

  static generateTestEmail(): string {
    return `test-${Date.now()}@example.com`;
  }

  static async clearAndType(page: Page, selector: string, text: string) {
    await page.fill(selector, '');
    await page.type(selector, text);
  }

  static async waitForAPIResponse(page: Page, urlPattern: string) {
    return await page.waitForResponse(response => 
      response.url().includes(urlPattern) && response.status() === 200
    );
  }

  // Email testing helpers
  static generateTestData(count: number = 5) {
    return Array.from({ length: count }, (_, i) => ({
      id: i + 1,
      name: `Test User ${i + 1}`,
      email: `user${i + 1}@example.com`,
      role: i % 2 === 0 ? 'admin' : 'user'
    }));
  }

  static async captureFailureEvidence(page: Page, testName: string) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${testName}-${timestamp}`;
    
    // Take screenshot
    await page.screenshot({ 
      path: `test-results/screenshots/${filename}.png`,
      fullPage: true 
    });
    
    // Save page HTML
    const html = await page.content();
    require('fs').writeFileSync(`test-results/html/${filename}.html`, html);
    
    return { screenshot: `${filename}.png`, html: `${filename}.html` };
  }

  static async waitForElement(page: Page, selector: string, timeout = 10000) {
    await page.waitForSelector(selector, { timeout, state: 'visible' });
  }

  static formatDuration(milliseconds: number): string {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  }
  
}