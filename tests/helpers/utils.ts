import { Page, Locator } from '@playwright/test';

/**
 * Wait for an element using multiple selectors
 * Returns the first visible element found
 */
export async function waitForAnySelector(
  page: Page,
  selectors: string[],
  options: { timeout?: number; state?: 'attached' | 'detached' | 'visible' | 'hidden' } = {}
): Promise<Locator | null> {
  const { timeout = 10000, state = 'visible' } = options;

  for (const selector of selectors) {
    try {
      const element = page.locator(selector).first();
      await element.waitFor({ state, timeout: timeout / selectors.length });
      return element;
    } catch {
      continue;
    }
  }

  return null;
}

/**
 * Click an element using multiple selectors
 */
export async function clickAnySelector(
  page: Page,
  selectors: string[],
  options: { timeout?: number } = {}
): Promise<boolean> {
  const element = await waitForAnySelector(page, selectors, options);
  if (element) {
    await element.click();
    return true;
  }
  return false;
}

/**
 * Wait for network to be idle with retry
 */
export async function waitForNetworkIdle(page: Page, timeout: number = 10000) {
  try {
    await page.waitForLoadState('networkidle', { timeout });
  } catch {
    // Fallback to domcontentloaded if networkidle times out
    await page.waitForLoadState('domcontentloaded', { timeout: 5000 });
  }
}

/**
 * Fill form field with multiple possible selectors
 */
export async function fillFormField(
  page: Page,
  selectors: string[],
  value: string,
  options: { timeout?: number } = {}
): Promise<boolean> {
  const element = await waitForAnySelector(page, selectors, options);
  if (element) {
    await element.fill(value);
    return true;
  }
  return false;
}

/**
 * Select option from dropdown with multiple possible selectors
 */
export async function selectOption(
  page: Page,
  selectors: string[],
  value: string | { index: number },
  options: { timeout?: number } = {}
): Promise<boolean> {
  const element = await waitForAnySelector(page, selectors, options);
  if (element) {
    if (typeof value === 'string') {
      await element.selectOption(value);
    } else {
      await element.selectOption(value);
    }
    return true;
  }
  return false;
}

/**
 * Wait for table to load and have data
 */
export async function waitForTableData(
  page: Page,
  tableSelector: string = 'table',
  timeout: number = 10000
): Promise<boolean> {
  try {
    // Wait for table to exist
    await page.waitForSelector(tableSelector, { timeout });

    // Wait for table body rows
    const rowSelector = `${tableSelector} tbody tr`;
    await page.waitForSelector(rowSelector, { timeout: 5000 });

    // Check if there's actual data (not just loading or empty state)
    const rowCount = await page.locator(rowSelector).count();
    return rowCount > 0;
  } catch {
    return false;
  }
}

/**
 * Retry an operation with exponential backoff
 */
export async function retryOperation<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error | undefined;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;
      if (i < maxRetries - 1) {
        // Exponential backoff: 1s, 2s, 4s, etc.
        const delay = baseDelay * Math.pow(2, i);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError || new Error('Operation failed after retries');
}

/**
 * Wait for element and check if visible
 */
export async function isElementVisible(
  page: Page,
  selector: string,
  timeout: number = 5000
): Promise<boolean> {
  try {
    const element = page.locator(selector).first();
    await element.waitFor({ state: 'visible', timeout });
    return true;
  } catch {
    return false;
  }
}

/**
 * Get text from element using multiple selectors
 */
export async function getTextFromAnySelector(
  page: Page,
  selectors: string[],
  options: { timeout?: number } = {}
): Promise<string | null> {
  const element = await waitForAnySelector(page, selectors, options);
  if (element) {
    return await element.textContent();
  }
  return null;
}

/**
 * Wait for specific URL pattern with retry
 */
export async function waitForUrlPattern(
  page: Page,
  pattern: RegExp | string,
  timeout: number = 10000
): Promise<boolean> {
  try {
    await page.waitForURL(pattern, { timeout });
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if page has any loading indicators
 */
export async function waitForLoadingToFinish(
  page: Page,
  timeout: number = 10000
): Promise<void> {
  const loadingSelectors = [
    '[class*="loading"]',
    '[class*="spinner"]',
    '[class*="skeleton"]',
    'text=/loading/i'
  ];

  try {
    // Wait for any loading indicator to appear
    for (const selector of loadingSelectors) {
      const element = page.locator(selector).first();
      if (await element.isVisible().catch(() => false)) {
        // Wait for it to disappear
        await element.waitFor({ state: 'hidden', timeout });
      }
    }
  } catch {
    // If timeout, continue anyway
  }

  // Final check - wait for network idle
  await waitForNetworkIdle(page, 5000);
}

/**
 * Generate unique test data
 */
export function generateTestData(prefix: string = 'test'): {
  timestamp: number;
  uniqueId: string;
  email: string;
  name: string;
} {
  const timestamp = Date.now();
  const uniqueId = `${prefix}_${timestamp}`;

  return {
    timestamp,
    uniqueId,
    email: `${uniqueId}@test.com`,
    name: `Test ${prefix} ${timestamp}`
  };
}

/**
 * Take screenshot with timestamp
 */
export async function takeTimestampedScreenshot(
  page: Page,
  name: string
): Promise<void> {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  await page.screenshot({
    path: `screenshots/${name}-${timestamp}.png`,
    fullPage: true
  });
}

/**
 * Navigate with retry
 */
export async function navigateWithRetry(
  page: Page,
  url: string,
  maxRetries: number = 3
): Promise<void> {
  await retryOperation(async () => {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await waitForNetworkIdle(page);
  }, maxRetries);
}
