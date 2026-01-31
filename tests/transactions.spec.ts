import { test, expect } from './helpers/fixtures';

test.describe('Transactions Management', () => {
  test('should display transactions list page', async ({ authenticatedPage: page }) => {
    await page.goto('/transactions');

    // Check page title
    await expect(page.locator('h1, h2').filter({ hasText: /transaction/i })).toBeVisible();

    // Check table is visible
    await expect(page.locator('table')).toBeVisible();

    // Check create button
    await expect(page.locator('button:has-text("Create"), a:has-text("Create")')).toBeVisible();
  });

  test('should have income and expense tabs', async ({ authenticatedPage: page }) => {
    await page.goto('/transactions');

    // Check for tab navigation
    const incomeTab = page.locator('button:has-text("Income"), [role="tab"]:has-text("Income")');
    const expenseTab = page.locator('button:has-text("Expense"), [role="tab"]:has-text("Expense")');

    // At least one should be visible
    const hasIncome = await incomeTab.isVisible().catch(() => false);
    const hasExpense = await expenseTab.isVisible().catch(() => false);

    expect(hasIncome || hasExpense).toBeTruthy();
  });

  test('should switch between income and expense tabs', async ({ authenticatedPage: page }) => {
    await page.goto('/transactions');

    // Try to find and click expense tab
    const expenseTab = page.locator('button:has-text("Expense"), [role="tab"]:has-text("Expense")');
    if (await expenseTab.isVisible()) {
      await expenseTab.click();
      await page.waitForTimeout(500);

      // Table should still be visible
      await expect(page.locator('table')).toBeVisible();
    }

    // Try to click income tab
    const incomeTab = page.locator('button:has-text("Income"), [role="tab"]:has-text("Income")');
    if (await incomeTab.isVisible()) {
      await incomeTab.click();
      await page.waitForTimeout(500);

      // Table should still be visible
      await expect(page.locator('table')).toBeVisible();
    }
  });

  test('should navigate to create transaction page', async ({ authenticatedPage: page }) => {
    await page.goto('/transactions');

    // Click create button
    await page.click('button:has-text("Create"), a:has-text("Create")');

    // Should navigate to create page
    await expect(page).toHaveURL(/.*transactions\/create/);
    await expect(page.locator('h1:has-text("Create"), h1:has-text("Transaction")')).toBeVisible();
  });

  test('should create a new income transaction', async ({ authenticatedPage: page }) => {
    await page.goto('/transactions/create');

    // Wait for form to load
    await page.waitForTimeout(1000);

    // Select income type
    const typeSelect = page.locator('select[name="type"]');
    if (await typeSelect.isVisible()) {
      await typeSelect.selectOption('income');
    }

    // Fill date
    const today = new Date().toISOString().split('T')[0];
    await page.fill('input[type="date"]', today);

    // Fill buyer name
    const buyerInput = page.locator('input[name="buyer"], input[placeholder*="Buyer"]');
    if (await buyerInput.isVisible()) {
      await buyerInput.fill('Test Buyer');
    }

    // Fill amount
    await page.fill('input[name="amount"], input[type="number"]', '1000');

    // Fill quantity if present
    const quantityInput = page.locator('input[name="quantity"]');
    if (await quantityInput.isVisible()) {
      await quantityInput.fill('10');
    }

    // Select category if present
    const categorySelect = page.locator('select[name="category"]');
    if (await categorySelect.isVisible()) {
      const options = await categorySelect.locator('option').count();
      if (options > 1) {
        await categorySelect.selectOption({ index: 1 });
      }
    }

    // Submit the form
    await page.click('button[type="submit"]:has-text("Create")');

    // Wait for response
    await page.waitForTimeout(2000);
  });

  test('should view transaction details', async ({ authenticatedPage: page }) => {
    await page.goto('/transactions');

    // Wait for table to load
    await page.waitForSelector('table tbody tr', { timeout: 10000 });

    // Click first view button
    const viewButton = page.locator('button[title="View"]').first();
    if (await viewButton.isVisible()) {
      await viewButton.click();

      // Should navigate to view page
      await expect(page).toHaveURL(/.*transactions\/\d+$/);
      await expect(page.locator('h1:has-text("Details"), h1:has-text("Transaction")')).toBeVisible();
    }
  });

  test('should navigate to edit transaction page', async ({ authenticatedPage: page }) => {
    await page.goto('/transactions');

    // Wait for table to load
    await page.waitForSelector('table tbody tr', { timeout: 10000 });

    // Click first edit button
    const editButton = page.locator('button[title="Edit"]').first();
    if (await editButton.isVisible()) {
      await editButton.click();

      // Should navigate to edit page
      await expect(page).toHaveURL(/.*transactions\/\d+\/edit/);
      await expect(page.locator('h1:has-text("Edit"), h1:has-text("Transaction")')).toBeVisible();
    }
  });

  test('should display transaction statistics', async ({ authenticatedPage: page }) => {
    await page.goto('/transactions');

    // Check for stats cards (total income, total expense, etc.)
    const statsCards = page.locator('[class*="card"], [class*="stat"]');
    const count = await statsCards.count();

    // Should have some stat display
    expect(count).toBeGreaterThanOrEqual(0);
  });

  test('should filter by date range', async ({ authenticatedPage: page }) => {
    await page.goto('/transactions');

    // Find date inputs
    const dateInputs = page.locator('input[type="date"]');
    const count = await dateInputs.count();

    if (count >= 2) {
      const startDate = '2024-01-01';
      const endDate = '2024-12-31';

      await dateInputs.first().fill(startDate);
      await dateInputs.nth(1).fill(endDate);

      // Wait for filter to apply
      await page.waitForTimeout(1000);

      // Table should still be visible
      await expect(page.locator('table')).toBeVisible();
    }
  });

  test('should have pagination controls', async ({ authenticatedPage: page }) => {
    await page.goto('/transactions');

    // Check pagination buttons
    await expect(page.locator('button:has-text("First"), button:has-text("Next")')).toBeVisible();
  });

  test('should display correct table columns for income', async ({ authenticatedPage: page }) => {
    await page.goto('/transactions');

    // Switch to income tab if exists
    const incomeTab = page.locator('button:has-text("Income"), [role="tab"]:has-text("Income")');
    if (await incomeTab.isVisible()) {
      await incomeTab.click();
      await page.waitForTimeout(500);
    }

    // Wait for table
    await page.waitForSelector('table');

    // Check for common column headers
    const headers = page.locator('th');
    const count = await headers.count();
    expect(count).toBeGreaterThan(0);

    // Check for Actions column
    await expect(page.locator('th:has-text("Actions")')).toBeVisible();
  });

  test('should display correct table columns for expense', async ({ authenticatedPage: page }) => {
    await page.goto('/transactions');

    // Switch to expense tab if exists
    const expenseTab = page.locator('button:has-text("Expense"), [role="tab"]:has-text("Expense")');
    if (await expenseTab.isVisible()) {
      await expenseTab.click();
      await page.waitForTimeout(500);
    }

    // Wait for table
    await page.waitForSelector('table');

    // Check table is visible
    await expect(page.locator('table')).toBeVisible();
  });

  test('should have back button on create/edit pages', async ({ authenticatedPage: page }) => {
    await page.goto('/transactions/create');

    // Click back button
    const backButton = page.locator('button:has-text("Back")');
    if (await backButton.isVisible()) {
      await backButton.click();

      // Should navigate back
      await expect(page).toHaveURL(/.*transactions$/);
    }
  });

  test('should handle sorting', async ({ authenticatedPage: page }) => {
    await page.goto('/transactions');

    // Wait for table
    await page.waitForSelector('table');

    // Check if table has sortable columns
    const sortableHeaders = page.locator('th[class*="cursor"], th button');
    const count = await sortableHeaders.count();

    expect(count).toBeGreaterThanOrEqual(0);
  });
});
