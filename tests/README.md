# Playwright Automation Testing

This directory contains end-to-end automation tests for the Farm Management Web Application using Playwright.

## 📋 Test Coverage

The test suite covers the following pages and features:

### Authentication (`auth.spec.ts`)
- ✅ Login with valid credentials
- ✅ Login with invalid credentials (error handling)
- ✅ Logout functionality
- ✅ Protected route redirection

### Users Management (`users.spec.ts`)
- ✅ Users list page display
- ✅ Navigate to create user page
- ✅ Create new user
- ✅ View user details
- ✅ Navigate to edit user page
- ✅ Update user information
- ✅ Back button navigation
- ✅ Pagination functionality
- ✅ Table columns verification

### Tasks Management (`tasks.spec.ts`)
- ✅ Tasks list page display
- ✅ Filter functionality (show/hide filters)
- ✅ Navigate to create task page
- ✅ Create new task
- ✅ View task details
- ✅ Navigate to edit task page
- ✅ Status indicators with colors
- ✅ Sortable columns
- ✅ Date range filtering
- ✅ Back button navigation
- ✅ Table columns verification

### Transactions Management (`transactions.spec.ts`)
- ✅ Transactions list page display
- ✅ Income and Expense tabs
- ✅ Tab switching functionality
- ✅ Navigate to create transaction page
- ✅ Create income transaction
- ✅ View transaction details
- ✅ Navigate to edit transaction page
- ✅ Transaction statistics display
- ✅ Date range filtering
- ✅ Pagination controls
- ✅ Table columns verification for income/expense
- ✅ Sorting functionality

### Dashboard (`dashboard.spec.ts`)
- ✅ Dashboard page display
- ✅ Statistics cards
- ✅ Charts and graphs
- ✅ Navigation menu
- ✅ Navigation to other pages (Users, Tasks, Transactions)
- ✅ Recent activity display
- ✅ User profile information
- ✅ Farm selector (if applicable)
- ✅ Responsive design (mobile viewport)
- ✅ Error-free loading
- ✅ Logout button functionality

## 🚀 Setup

### Prerequisites

1. Node.js (v18 or higher)
2. npm or yarn
3. Running backend API server
4. Running frontend dev server

### Installation

```bash
# Install dependencies
npm install

# Install Playwright browsers (if not already done)
npx playwright install
```

### Configuration

1. **Environment Variables**: Copy `.env.test` to `.env.test.local` and update with your test credentials:

```bash
cp .env.test .env.test.local
```

Edit `.env.test.local`:

```env
TEST_EMAIL=your-test-email@example.com
TEST_PASSWORD=your-test-password
NEXT_PUBLIC_API_URL=http://localhost:8000
```

2. **Base URL**: The default base URL is `http://localhost:3000`. You can change it in `playwright.config.ts` or set the `BASE_URL` environment variable.

## 🧪 Running Tests

### Run All Tests

```bash
# Run all tests
npx playwright test

# Run tests in UI mode (interactive)
npx playwright test --ui

# Run tests in headed mode (see browser)
npx playwright test --headed
```

### Run Specific Test Files

```bash
# Run authentication tests only
npx playwright test auth.spec.ts

# Run users tests only
npx playwright test users.spec.ts

# Run tasks tests only
npx playwright test tasks.spec.ts

# Run transactions tests only
npx playwright test transactions.spec.ts

# Run dashboard tests only
npx playwright test dashboard.spec.ts
```

### Run Tests on Specific Browsers

```bash
# Run on Chromium only
npx playwright test --project=chromium

# Run on Firefox only
npx playwright test --project=firefox

# Run on Webkit (Safari) only
npx playwright test --project=webkit
```

### Run Tests with Options

```bash
# Run in debug mode
npx playwright test --debug

# Run with specific number of workers
npx playwright test --workers=2

# Run failed tests only
npx playwright test --last-failed

# Update snapshots (if using visual regression)
npx playwright test --update-snapshots
```

## 📊 View Test Results

### HTML Report

After running tests, view the HTML report:

```bash
npx playwright show-report
```

### Test Traces

If a test fails, traces are automatically captured. View them using:

```bash
npx playwright show-trace trace.zip
```

## 📝 Writing New Tests

### Test Structure

Tests use the custom fixture for authenticated pages:

```typescript
import { test, expect } from './helpers/fixtures';

test.describe('Feature Name', () => {
  test('should do something', async ({ authenticatedPage: page }) => {
    await page.goto('/your-page');

    // Your test assertions
    await expect(page.locator('h1')).toBeVisible();
  });
});
```

### Helper Functions

#### Authentication

```typescript
import { login, logout, isLoggedIn } from './helpers/auth';

// Login manually
await login(page, 'email@test.com', 'password');

// Logout
await logout(page);

// Check if logged in
const loggedIn = await isLoggedIn(page);
```

## 🔧 Configuration Files

- **`playwright.config.ts`**: Main Playwright configuration
- **`.env.test`**: Test environment variables template
- **`.env.test.local`**: Local test credentials (git-ignored)
- **`tests/helpers/auth.ts`**: Authentication helper functions
- **`tests/helpers/fixtures.ts`**: Custom test fixtures

## 🎯 Best Practices

1. **Use Descriptive Test Names**: Each test should clearly describe what it's testing
2. **Keep Tests Independent**: Tests should not depend on each other
3. **Use Page Object Model**: For complex pages, consider creating page objects
4. **Wait for Elements**: Use `waitForSelector` or `waitForTimeout` when needed
5. **Clean Up**: Always clean up test data if creating records
6. **Use Test Data**: Use unique identifiers (timestamps) for test data
7. **Check Visibility**: Always verify elements are visible before interacting

## 🐛 Debugging Tips

1. **Run in Headed Mode**: See what's happening in the browser
   ```bash
   npx playwright test --headed
   ```

2. **Use Debug Mode**: Step through tests
   ```bash
   npx playwright test --debug
   ```

3. **Add Screenshots**: Capture screenshots at key points
   ```typescript
   await page.screenshot({ path: 'screenshot.png' });
   ```

4. **Console Logs**: Check browser console
   ```typescript
   page.on('console', msg => console.log(msg.text()));
   ```

5. **Slow Down**: Run tests slower to see what's happening
   ```typescript
   await page.goto('/users', { timeout: 60000 });
   ```

## 📦 Scripts

Add these scripts to your `package.json`:

```json
{
  "scripts": {
    "test": "playwright test",
    "test:ui": "playwright test --ui",
    "test:headed": "playwright test --headed",
    "test:debug": "playwright test --debug",
    "test:report": "playwright show-report",
    "test:chromium": "playwright test --project=chromium",
    "test:firefox": "playwright test --project=firefox",
    "test:webkit": "playwright test --project=webkit"
  }
}
```

## 🔄 CI/CD Integration

### GitHub Actions Example

```yaml
name: Playwright Tests

on:
  push:
    branches: [ main, development ]
  pull_request:
    branches: [ main, development ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - name: Install dependencies
        run: npm ci
      - name: Install Playwright browsers
        run: npx playwright install --with-deps
      - name: Run Playwright tests
        run: npx playwright test
        env:
          TEST_EMAIL: ${{ secrets.TEST_EMAIL }}
          TEST_PASSWORD: ${{ secrets.TEST_PASSWORD }}
      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 30
```

## 📞 Support

For issues or questions:
1. Check the [Playwright Documentation](https://playwright.dev)
2. Review test output and traces
3. Contact the development team

## 📄 License

This test suite is part of the Farm Management Application project.
