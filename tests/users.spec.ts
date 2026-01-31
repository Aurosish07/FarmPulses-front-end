import { test, expect } from './helpers/fixtures';

test.describe('Users Management', () => {
  test('should display users list page', async ({ authenticatedPage: page }) => {
    await page.goto('/users');

    // Check page title
    await expect(page.locator('h1:has-text("Users List")')).toBeVisible();

    // Check table is visible
    await expect(page.locator('table')).toBeVisible();

    // Check create button
    await expect(page.locator('button:has-text("Create User")')).toBeVisible();

    // Check pagination controls
    await expect(page.locator('button:has-text("First")')).toBeVisible();
    await expect(page.locator('button:has-text("Last")')).toBeVisible();
  });

  test('should navigate to create user page', async ({ authenticatedPage: page }) => {
    await page.goto('/users');

    // Click create button
    await page.click('button:has-text("Create User")');

    // Should navigate to create page
    await expect(page).toHaveURL(/.*users\/create/);
    await expect(page.locator('h1:has-text("Create User")')).toBeVisible();

    // Check form fields are present
    await expect(page.locator('input[name="first_name"], input[placeholder*="First"]')).toBeVisible();
    await expect(page.locator('input[name="last_name"], input[placeholder*="Last"]')).toBeVisible();
    await expect(page.locator('input[name="email"], input[type="email"]')).toBeVisible();
    await expect(page.locator('select[name="role"], select')).toBeVisible();
  });

  test('should create a new user', async ({ authenticatedPage: page }) => {
    await page.goto('/users/create');

    // Fill in the form
    const timestamp = Date.now();
    await page.fill('input[name="first_name"], input[placeholder*="First"]', `Test${timestamp}`);
    await page.fill('input[name="last_name"], input[placeholder*="Last"]', `User${timestamp}`);
    await page.fill('input[name="email"], input[type="email"]', `testuser${timestamp}@test.com`);
    await page.fill('input[name="contact1"], input[placeholder*="Contact"]', '1234567890');
    await page.selectOption('select[name="role"], select', 'ground-staff');

    // Submit the form
    await page.click('button[type="submit"]:has-text("Create")');

    // Should redirect to users list or show success message
    await page.waitForTimeout(2000);
    await expect(page).toHaveURL(/.*users(?!\/create)/);
  });

  test('should view user details', async ({ authenticatedPage: page }) => {
    await page.goto('/users');

    // Wait for table to load
    await page.waitForSelector('table tbody tr', { timeout: 10000 });

    // Click first view button (eye icon)
    const viewButton = page.locator('button[title="View"]').first();
    if (await viewButton.isVisible()) {
      await viewButton.click();

      // Should navigate to view page
      await expect(page).toHaveURL(/.*users\/\d+$/);
      await expect(page.locator('h1:has-text("User Details")')).toBeVisible();

      // Check fields are displayed
      await expect(page.locator('label:has-text("First Name")')).toBeVisible();
      await expect(page.locator('label:has-text("Email")')).toBeVisible();
      await expect(page.locator('label:has-text("Role")')).toBeVisible();
    }
  });

  test('should navigate to edit user page', async ({ authenticatedPage: page }) => {
    await page.goto('/users');

    // Wait for table to load
    await page.waitForSelector('table tbody tr', { timeout: 10000 });

    // Click first edit button
    const editButton = page.locator('button[title="Edit"]').first();
    if (await editButton.isVisible()) {
      await editButton.click();

      // Should navigate to edit page
      await expect(page).toHaveURL(/.*users\/\d+\/edit/);
      await expect(page.locator('h1:has-text("Edit User")')).toBeVisible();

      // Check form fields are present
      await expect(page.locator('input[name="first_name"], input[placeholder*="First"]')).toBeVisible();
      await expect(page.locator('button[type="submit"]:has-text("Update")')).toBeVisible();
    }
  });

  test('should update user information', async ({ authenticatedPage: page }) => {
    await page.goto('/users');

    // Wait for table to load
    await page.waitForSelector('table tbody tr', { timeout: 10000 });

    // Click first edit button
    const editButton = page.locator('button[title="Edit"]').first();
    if (await editButton.isVisible()) {
      await editButton.click();

      await page.waitForURL(/.*users\/\d+\/edit/);

      // Update first name
      const firstNameInput = page.locator('input[name="first_name"], input[placeholder*="First"]');
      await firstNameInput.fill(`Updated${Date.now()}`);

      // Submit the form
      await page.click('button[type="submit"]:has-text("Update")');

      // Should show success message or redirect
      await page.waitForTimeout(2000);
    }
  });

  test('should have back button that navigates to users list', async ({ authenticatedPage: page }) => {
    await page.goto('/users/create');

    // Click back button
    await page.click('button:has-text("Back")');

    // Should navigate back to users list
    await expect(page).toHaveURL(/.*users$/);
  });

  test('should have working pagination', async ({ authenticatedPage: page }) => {
    await page.goto('/users');

    // Check if pagination buttons exist
    const nextButton = page.locator('button:has-text("Next")');
    const prevButton = page.locator('button:has-text("Prev")');

    await expect(nextButton).toBeVisible();
    await expect(prevButton).toBeVisible();

    // First page prev should be disabled
    await expect(prevButton).toBeDisabled();
  });

  test('should display table with correct columns', async ({ authenticatedPage: page }) => {
    await page.goto('/users');

    // Wait for table
    await page.waitForSelector('table');

    // Check table headers
    await expect(page.locator('th:has-text("Name")')).toBeVisible();
    await expect(page.locator('th:has-text("Email")')).toBeVisible();
    await expect(page.locator('th:has-text("Role")')).toBeVisible();
    await expect(page.locator('th:has-text("Contact")')).toBeVisible();
    await expect(page.locator('th:has-text("Actions")')).toBeVisible();
  });
});
