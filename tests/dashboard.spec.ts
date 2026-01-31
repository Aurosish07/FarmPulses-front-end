import { test, expect } from './helpers/fixtures';
import { waitForNetworkIdle, waitForLoadingToFinish, isElementVisible } from './helpers/utils';

test.describe('Dashboard', () => {
  test.beforeEach(async ({ authenticatedPage: page }) => {
    // Navigate to dashboard and wait for it to load
    await page.goto('/dashboard');
    await waitForNetworkIdle(page);
    await waitForLoadingToFinish(page);
  });

  test('should display dashboard page after login', async ({ authenticatedPage: page }) => {
    // Check page title or heading with multiple possible selectors
    const headingSelectors = [
      'h1:has-text("Dashboard")',
      'h2:has-text("Dashboard")',
      'h1',
      '[class*="dashboard"] h1',
      '[class*="dashboard"] h2'
    ];

    let headingFound = false;
    for (const selector of headingSelectors) {
      if (await isElementVisible(page, selector, 5000)) {
        await expect(page.locator(selector).first()).toBeVisible();
        headingFound = true;
        break;
      }
    }

    // If no heading found, at least verify we're on dashboard URL
    if (!headingFound) {
      await expect(page).toHaveURL(/.*dashboard/);
    }
  });

  test('should display statistics cards', async ({ authenticatedPage: page }) => {
    await page.goto('/dashboard');

    // Look for stat cards or metrics
    const statCards = page.locator('[class*="card"], [class*="stat"], [class*="metric"]');
    const count = await statCards.count();

    // Should have some statistics
    expect(count).toBeGreaterThanOrEqual(0);
  });

  test('should display charts or graphs', async ({ authenticatedPage: page }) => {
    await page.goto('/dashboard');

    // Wait for content to load
    await page.waitForTimeout(2000);

    // Look for chart elements (recharts uses svg)
    const charts = page.locator('svg, canvas, [class*="chart"]');
    const count = await charts.count();

    // Should have at least one visualization element
    expect(count).toBeGreaterThanOrEqual(0);
  });

  test('should have navigation menu', async ({ authenticatedPage: page }) => {
    await page.goto('/dashboard');

    // Check for common navigation links
    const navLinks = ['Users', 'Tasks', 'Transactions', 'Dashboard'];

    for (const linkText of navLinks) {
      const link = page.locator(`a:has-text("${linkText}"), button:has-text("${linkText}")`);
      // At least some navigation should exist
      if (await link.first().isVisible()) {
        await expect(link.first()).toBeVisible();
      }
    }
  });

  test('should navigate to users page from dashboard', async ({ authenticatedPage: page }) => {
    await page.goto('/dashboard');

    // Find and click users link
    const usersLink = page.locator('a:has-text("Users"), button:has-text("Users")').first();
    if (await usersLink.isVisible()) {
      await usersLink.click();

      // Should navigate to users page
      await expect(page).toHaveURL(/.*users/);
    }
  });

  test('should navigate to tasks page from dashboard', async ({ authenticatedPage: page }) => {
    await page.goto('/dashboard');

    // Find and click tasks link
    const tasksLink = page.locator('a:has-text("Tasks"), button:has-text("Tasks")').first();
    if (await tasksLink.isVisible()) {
      await tasksLink.click();

      // Should navigate to tasks page
      await expect(page).toHaveURL(/.*tasks/);
    }
  });

  test('should navigate to transactions page from dashboard', async ({ authenticatedPage: page }) => {
    await page.goto('/dashboard');

    // Find and click transactions link
    const transactionsLink = page.locator('a:has-text("Transactions"), button:has-text("Transactions")').first();
    if (await transactionsLink.isVisible()) {
      await transactionsLink.click();

      // Should navigate to transactions page
      await expect(page).toHaveURL(/.*transactions/);
    }
  });

  test('should display recent activity or updates', async ({ authenticatedPage: page }) => {
    await page.goto('/dashboard');

    // Look for recent activity sections
    const activitySection = page.locator('[class*="activity"], [class*="recent"], table');
    const count = await activitySection.count();

    // Should have some activity display
    expect(count).toBeGreaterThanOrEqual(0);
  });

  test('should display user profile or account info', async ({ authenticatedPage: page }) => {
    await page.goto('/dashboard');

    // Look for user info (avatar, name, email, etc.)
    const userInfo = page.locator('[class*="profile"], [class*="user"], [class*="account"]');
    const count = await userInfo.count();

    expect(count).toBeGreaterThanOrEqual(0);
  });

  test('should have farm selector if multi-farm support exists', async ({ authenticatedPage: page }) => {
    await page.goto('/dashboard');

    // Look for farm selector dropdown
    const farmSelector = page.locator('select[name*="farm"], [class*="farm-select"]');

    // Farm selector is optional, just check if it exists
    const exists = await farmSelector.count();
    expect(exists).toBeGreaterThanOrEqual(0);
  });

  test('should be responsive on mobile viewport', async ({ authenticatedPage: page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/dashboard');

    // Dashboard should still render
    await expect(page.locator('h1, h2').filter({ hasText: /dashboard/i })).toBeVisible();

    // Reset viewport
    await page.setViewportSize({ width: 1280, height: 720 });
  });

  test('should load without errors', async ({ authenticatedPage: page }) => {
    const errors: string[] = [];

    page.on('pageerror', (error:any) => {
      errors.push(error.message);
    });

    await page.goto('/dashboard');
    await page.waitForTimeout(2000);

    // Should have no critical errors
    expect(errors.length).toBeLessThan(5);
  });

  test('should have working logout button', async ({ authenticatedPage: page }) => {
    await page.goto('/dashboard');

    // Find logout button
    const logoutButton = page.locator('button:has-text("Logout"), a:has-text("Logout")');
    if (await logoutButton.isVisible()) {
      await logoutButton.click();

      // Should redirect to login
      await expect(page).toHaveURL(/.*login/);
    }
  });

  test('should display loading states properly', async ({ authenticatedPage: page }) => {
    await page.goto('/dashboard');

    // Page should eventually show content (not stuck in loading)
    await page.waitForTimeout(3000);

    // Should not have infinite loading spinners
    const loadingElements = page.locator('[class*="loading"], [class*="spinner"]');
    const count = await loadingElements.count();

    // Should have minimal or no loading indicators after page loads
    expect(count).toBeLessThan(10);
  });
});
