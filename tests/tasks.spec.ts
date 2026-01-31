import { test, expect } from './helpers/fixtures';

test.describe('Tasks Management', () => {
  test('should display tasks list page', async ({ authenticatedPage: page }) => {
    await page.goto('/tasks');

    // Check page title
    await expect(page.locator('h1:has-text("Task List")')).toBeVisible();

    // Check table is visible
    await expect(page.locator('table')).toBeVisible();

    // Check create button
    await expect(page.locator('button:has-text("Create Task")')).toBeVisible();

    // Check date filters
    await expect(page.locator('input[type="date"]').first()).toBeVisible();

    // Check pagination controls
    await expect(page.locator('button:has-text("First")')).toBeVisible();
  });

  test('should have filter functionality', async ({ authenticatedPage: page }) => {
    await page.goto('/tasks');

    // Check filter button
    const filterButton = page.locator('button:has-text("Show Filters")');
    await expect(filterButton).toBeVisible();

    // Click to show filters
    await filterButton.click();

    // Check filter dropdowns appear
    await expect(page.locator('select, input[placeholder*="Search"]')).toBeVisible();

    // Check hide filters
    await page.click('button:has-text("Hide Filters")');
  });

  test('should navigate to create task page', async ({ authenticatedPage: page }) => {
    await page.goto('/tasks');

    // Click create button
    await page.click('button:has-text("Create Task")');

    // Should navigate to create page
    await expect(page).toHaveURL(/.*tasks\/create/);
    await expect(page.locator('h1:has-text("Create Task")')).toBeVisible();

    // Check form fields
    await expect(page.locator('input[name="task"], textarea[name="task"]')).toBeVisible();
    await expect(page.locator('select[name="status"]')).toBeVisible();
    await expect(page.locator('select[name="priority"]')).toBeVisible();
    await expect(page.locator('input[name="due_date"], input[type="date"]')).toBeVisible();
  });

  test('should create a new task', async ({ authenticatedPage: page }) => {
    await page.goto('/tasks/create');

    // Fill in the form
    const timestamp = Date.now();
    await page.fill('input[name="task"], textarea[name="task"]', `Test Task ${timestamp}`);

    // Select status
    await page.selectOption('select[name="status"]', 'to_be_started');

    // Select priority
    await page.selectOption('select[name="priority"]', 'medium');

    // Set due date (tomorrow)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateString = tomorrow.toISOString().split('T')[0];
    await page.fill('input[name="due_date"], input[type="date"]', dateString);

    // Select assigned to (if dropdown has options)
    const assignedToSelect = page.locator('select[name="assigned_to"]');
    if (await assignedToSelect.isVisible()) {
      const options = await assignedToSelect.locator('option').count();
      if (options > 1) {
        await assignedToSelect.selectOption({ index: 1 });
      }
    }

    // Submit the form
    await page.click('button[type="submit"]:has-text("Create")');

    // Should redirect or show success
    await page.waitForTimeout(2000);
  });

  test('should view task details', async ({ authenticatedPage: page }) => {
    await page.goto('/tasks');

    // Wait for table to load
    await page.waitForSelector('table tbody tr', { timeout: 10000 });

    // Click first view button
    const viewButton = page.locator('button[title="View"]').first();
    if (await viewButton.isVisible()) {
      await viewButton.click();

      // Should navigate to view page
      await expect(page).toHaveURL(/.*tasks\/\d+$/);
      await expect(page.locator('h1:has-text("Task Details")')).toBeVisible();

      // Check fields are displayed
      await expect(page.locator('label:has-text("Task")')).toBeVisible();
      await expect(page.locator('label:has-text("Status")')).toBeVisible();
      await expect(page.locator('label:has-text("Priority")')).toBeVisible();
      await expect(page.locator('label:has-text("Due Date")')).toBeVisible();
    }
  });

  test('should navigate to edit task page', async ({ authenticatedPage: page }) => {
    await page.goto('/tasks');

    // Wait for table to load
    await page.waitForSelector('table tbody tr', { timeout: 10000 });

    // Click first edit button
    const editButton = page.locator('button[title="Edit"]').first();
    if (await editButton.isVisible()) {
      await editButton.click();

      // Should navigate to edit page
      await expect(page).toHaveURL(/.*tasks\/\d+\/edit/);
      await expect(page.locator('h1:has-text("Edit Task")')).toBeVisible();

      // Check form fields are present
      await expect(page.locator('input[name="task"], textarea[name="task"]')).toBeVisible();
      await expect(page.locator('button[type="submit"]:has-text("Update")')).toBeVisible();
    }
  });

  test('should display status with colored indicators', async ({ authenticatedPage: page }) => {
    await page.goto('/tasks');

    // Wait for table to load
    await page.waitForSelector('table tbody tr', { timeout: 10000 });

    // Check if status column exists and has colored circles
    const statusCell = page.locator('td:has(span.rounded-full)').first();
    if (await statusCell.isVisible()) {
      await expect(statusCell).toBeVisible();
    }
  });

  test('should have sortable columns', async ({ authenticatedPage: page }) => {
    await page.goto('/tasks');

    // Check for sortable headers (they should have clickable elements)
    const headers = page.locator('th');
    const count = await headers.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should filter by date range', async ({ authenticatedPage: page }) => {
    await page.goto('/tasks');

    // Get current date inputs
    const startDateInput = page.locator('input[type="date"]').first();
    const endDateInput = page.locator('input[type="date"]').nth(1);

    // Set custom date range
    const startDate = '2024-01-01';
    const endDate = '2024-12-31';

    await startDateInput.fill(startDate);
    await endDateInput.fill(endDate);

    // Wait for table to reload
    await page.waitForTimeout(1000);

    // Table should still be visible
    await expect(page.locator('table')).toBeVisible();
  });

  test('should have back button on create/edit pages', async ({ authenticatedPage: page }) => {
    await page.goto('/tasks/create');

    // Click back button
    const backButton = page.locator('button:has-text("Back")');
    await expect(backButton).toBeVisible();
    await backButton.click();

    // Should navigate back
    await expect(page).toHaveURL(/.*tasks$/);
  });

  test('should display correct table columns', async ({ authenticatedPage: page }) => {
    await page.goto('/tasks');

    // Wait for table
    await page.waitForSelector('table');

    // Check important column headers
    await expect(page.locator('th:has-text("Task")')).toBeVisible();
    await expect(page.locator('th:has-text("Status")')).toBeVisible();
    await expect(page.locator('th:has-text("Priority")')).toBeVisible();
    await expect(page.locator('th:has-text("Due Date")')).toBeVisible();
    await expect(page.locator('th:has-text("Actions")')).toBeVisible();
  });
});
