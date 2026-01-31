import { Page } from '@playwright/test';

export async function login(page: Page, email?: string, password?: string) {
  const testEmail = email || process.env.TEST_EMAIL || 'admin@example.com';
  const testPassword = password || process.env.TEST_PASSWORD || 'admin';

  await page.goto('/login');

  // Wait for form to be visible and fill with correct selectors
  await page.waitForSelector('input[name="email"]', { timeout: 10000 });
  await page.fill('input[name="email"]', testEmail);
  await page.fill('input[name="password"]', testPassword);

  // Click login button
  await page.click('button[type="submit"]');

  // Wait for navigation - could be select-farm or dashboard
  await page.waitForURL(/.*\/(select-farm|dashboard)/, { timeout: 15000 });

  // If on select-farm page, select the first available farm
  const currentUrl = page.url();
  if (currentUrl.includes('select-farm')) {
    await handleFarmSelection(page);
  }
}

export async function handleFarmSelection(page: Page) {
  // Wait for farms to load
  await page.waitForLoadState('networkidle', { timeout: 10000 });

  // Wait for either farm cards or "no farms" message
  try {
    // Try to find farm cards (grid items that are clickable)
    const farmCard = page.locator('.grid > div.bg-white').first();
    await farmCard.waitFor({ state: 'visible', timeout: 5000 });

    // Click the first farm
    await farmCard.click();

    // Wait for navigation to dashboard
    await page.waitForURL('**/dashboard', { timeout: 10000 });
  } catch (error) {
    // If no farms are available, that's also a valid state
    const noFarmsMessage = page.locator('text=/No farms available/i');
    const hasNoFarms = await noFarmsMessage.isVisible().catch(() => false);

    if (!hasNoFarms) {
      throw new Error('Unable to find farms or farm selection failed');
    }
  }
}

export async function logout(page: Page) {
  try {
    // Try multiple ways to find and click logout
    const logoutSelectors = [
      'text=Logout',
      'button:has-text("Logout")',
      'a:has-text("Logout")',
      '[title="Logout"]'
    ];

    let clicked = false;
    for (const selector of logoutSelectors) {
      const element = page.locator(selector).first();
      if (await element.isVisible({ timeout: 2000 }).catch(() => false)) {
        // Check if logout is in a dropdown menu
        const profileButton = page.locator('button').filter({ hasText: /@|admin/i }).first();
        if (await profileButton.isVisible().catch(() => false)) {
          await profileButton.click();
          await page.waitForTimeout(500);
        }

        await element.click();
        clicked = true;
        break;
      }
    }

    if (!clicked) {
      throw new Error('Logout button not found');
    }

    // Wait for navigation to login
    await page.waitForURL('**/login', { timeout: 10000 });
  } catch (error) {
    console.warn('Logout failed:', error);
    // Clear storage as fallback
    await page.context().clearCookies();
    await page.evaluate(() => localStorage.clear());
    await page.goto('/login');
  }
}

export async function isLoggedIn(page: Page): Promise<boolean> {
  try {
    // Check multiple indicators of logged-in state
    const indicators = [
      page.locator('text=/Dashboard|Select.*Farm/i'),
      page.locator('[class*="dashboard"]'),
      page.locator('button:has-text("Logout")')
    ];

    for (const indicator of indicators) {
      if (await indicator.isVisible({ timeout: 3000 }).catch(() => false)) {
        return true;
      }
    }

    // Check if authToken exists in localStorage
    const hasToken = await page.evaluate(() => {
      return !!localStorage.getItem('authToken');
    });

    return hasToken;
  } catch {
    return false;
  }
}

export async function ensureLoggedIn(page: Page, email?: string, password?: string) {
  const loggedIn = await isLoggedIn(page);
  if (!loggedIn) {
    await login(page, email, password);
  }
}

export async function waitForPageReady(page: Page, timeout: number = 10000) {
  // Wait for network to be idle and page to be loaded
  await Promise.race([
    page.waitForLoadState('networkidle', { timeout }),
    page.waitForLoadState('domcontentloaded', { timeout })
  ]);
}
