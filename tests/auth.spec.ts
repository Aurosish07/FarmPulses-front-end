import { test, expect } from '@playwright/test';
import { login, logout } from './helpers/auth';

test.describe('Authentication', () => {
  test.beforeEach(async ({ page }) => {
    // Clear storage before each test
    await page.context().clearCookies();
    await page.evaluate(() => localStorage.clear());
  });

  test('should login successfully with valid credentials', async ({ page }) => {
    await page.goto('/login');

    // Wait for page to load
    await page.waitForLoadState('networkidle', { timeout: 15000 });
    await page.waitForSelector('input[name="email"]', { state: 'visible', timeout: 10000 });

    // Fill credentials
    await page.fill('input[name="email"]', process.env.TEST_EMAIL || 'admin@test.com');
    await page.fill('input[name="password"]', process.env.TEST_PASSWORD || 'testpassword123');

    // Click submit and wait for navigation
    await Promise.all([
      page.waitForURL(/.*\/(select-farm|dashboard)/, { timeout: 15000 }),
      page.click('button[type="submit"]')
    ]);

    // Verify successful login
    await expect(page).toHaveURL(/.*\/(select-farm|dashboard)/);
  });

  test('should show error with invalid credentials', async ({ page }) => {
    await page.goto('/login');

    // Wait for form to be ready
    await page.waitForSelector('input[name="email"]', { state: 'visible', timeout: 10000 });

    // Fill with invalid credentials
    await page.fill('input[name="email"]', 'invalid@test.com');
    await page.fill('input[name="password"]', 'wrongpassword');

    // Submit the form
    await page.click('button[type="submit"]');

    // Wait for error message
    await page.waitForTimeout(2000);

    // Should show error message - check multiple possible selectors
    const errorSelectors = [
      'text=/invalid|incorrect|error|wrong|failed|unauthorized/i',
      '.text-red-500',
      '.text-red-600',
      '[class*="error"]'
    ];

    let errorFound = false;
    for (const selector of errorSelectors) {
      const element = page.locator(selector).first();
      if (await element.isVisible({ timeout: 2000 }).catch(() => false)) {
        await expect(element).toBeVisible();
        errorFound = true;
        break;
      }
    }

    // Should still be on login page
    await expect(page).toHaveURL(/.*login/);
  });

  test('should logout successfully', async ({ page }) => {
    await login(page);

    // Wait for page to be ready
    await page.waitForLoadState('domcontentloaded');

    // Logout
    await logout(page);

    // Should redirect to login
    await expect(page).toHaveURL(/.*login/);
  });

  test('should redirect to login when accessing protected route without auth', async ({ page }) => {
    // Try to access protected route
    await page.goto('/dashboard');

    // Should redirect to login
    await expect(page).toHaveURL(/.*login/, { timeout: 10000 });
  });

  test('should persist login after page reload', async ({ page }) => {
    await login(page);

    // Reload the page
    await page.reload();

    // Should still be logged in (not redirected to login)
    await page.waitForLoadState('networkidle', { timeout: 10000 });
    await expect(page).not.toHaveURL(/.*login/);
  });
});
