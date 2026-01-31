# Playwright Test Suite Setup Guide

Complete guide for setting up and running the Playwright automation tests for the Farm Management Application.

## 📋 Prerequisites

Before you begin, ensure you have:

1. **Node.js** (v18 or higher)
2. **npm** or **yarn**
3. **Backend API server** running (default: `http://localhost:8000`)
4. **Frontend dev server** running (default: `http://localhost:3000`)
5. **Test user account** with admin role

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd webapp
npm install
```

### 2. Install Playwright Browsers

```bash
npx playwright install chromium
```

For all browsers (optional):
```bash
npx playwright install
```

### 3. Configure Test Environment

Create `.env.test.local` file in the `webapp` directory:

```bash
cp .env.test .env.test.local
```

Edit `.env.test.local` with your test credentials:

```env
# Test user credentials (admin role required)
TEST_EMAIL=your-admin-email@example.com
TEST_PASSWORD=your-admin-password

# API URL for testing
NEXT_PUBLIC_API_URL=http://localhost:8000

# Base URL for Playwright tests
BASE_URL=http://localhost:3000
```

### 4. Start Required Services

**Terminal 1 - Backend API:**
```bash
cd backend
python manage.py runserver 8000
```

**Terminal 2 - Frontend Dev Server:**
```bash
cd webapp
npm run dev
```

### 5. Run Tests

**Run all tests:**
```bash
npm test
```

**Run specific test file:**
```bash
npx playwright test auth.spec.ts
npx playwright test users.spec.ts
npx playwright test tasks.spec.ts
npx playwright test transactions.spec.ts
npx playwright test dashboard.spec.ts
```

**Run in UI mode (interactive):**
```bash
npx playwright test --ui
```

**Run in headed mode (see browser):**
```bash
npx playwright test --headed
```

## 📁 Project Structure

```
webapp/
├── tests/
│   ├── helpers/
│   │   ├── auth.ts           # Authentication helpers
│   │   ├── fixtures.ts       # Custom test fixtures
│   │   └── utils.ts          # Utility functions
│   ├── auth.spec.ts          # Authentication tests
│   ├── dashboard.spec.ts     # Dashboard tests
│   ├── tasks.spec.ts         # Tasks management tests
│   ├── transactions.spec.ts  # Transactions tests
│   ├── users.spec.ts         # Users management tests
│   ├── README.md             # Test documentation
│   ├── SETUP.md             # This file
│   └── GETTING_STARTED.md   # Getting started guide
├── playwright.config.ts      # Playwright configuration
├── .env.test                 # Test environment template
└── .env.test.local          # Your local test credentials (git-ignored)
```

## 🔧 Configuration Details

### Playwright Config (`playwright.config.ts`)

The configuration includes:

- **Test timeout**: 60 seconds per test
- **Action timeout**: 15 seconds for user actions
- **Navigation timeout**: 30 seconds for page navigation
- **Retries**: 1 retry on failure (2 in CI)
- **Workers**: 1 worker (sequential tests)
- **Screenshots**: Captured on failure
- **Videos**: Recorded on failure
- **Traces**: Retained on failure

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `TEST_EMAIL` | Admin user email | `admin@example.com` |
| `TEST_PASSWORD` | Admin user password | `admin` |
| `NEXT_PUBLIC_API_URL` | Backend API URL | `http://localhost:8000` |
| `BASE_URL` | Frontend base URL | `http://localhost:3000` |

## 🧪 Test Suites

### 1. Authentication Tests (`auth.spec.ts`)

Tests login, logout, and authentication flows including:
- Valid login with select-farm flow
- Invalid credentials error handling
- Protected route redirection
- Session persistence

### 2. Dashboard Tests (`dashboard.spec.ts`)

Tests dashboard functionality:
- Page display and navigation
- Statistics cards
- Charts and visualizations
- Navigation menu
- Mobile responsiveness

### 3. Users Management Tests (`users.spec.ts`)

Tests CRUD operations for users:
- List users with pagination
- Create new user
- View user details
- Edit user information
- Form validation

### 4. Tasks Management Tests (`tasks.spec.ts`)

Tests task management features:
- Task list display
- Create, view, edit tasks
- Filter and search
- Date range filtering
- Status indicators

### 5. Transactions Tests (`transactions.spec.ts`)

Tests transaction management:
- Income/Expense tabs
- Create transactions
- View transaction details
- Date filtering
- Statistics display

## 🎯 Key Features

### Robust Authentication Flow

The test suite handles the complete authentication flow:

1. Login with credentials
2. Automatic farm selection (if required)
3. Navigation to dashboard
4. Session management

```typescript
import { login } from './helpers/auth';

test('example test', async ({ page }) => {
  await login(page);
  // Test continues with authenticated session
});
```

### Smart Selectors

Tests use multiple selector strategies for resilience:

```typescript
const selectors = [
  'button:has-text("Create")',
  'button[type="submit"]:has-text("Create")',
  '[data-testid="create-button"]'
];
```

### Automatic Retries

Built-in retry logic for flaky operations:

```typescript
import { retryOperation } from './helpers/utils';

await retryOperation(async () => {
  await page.click('button');
}, 3); // Retry up to 3 times
```

### Wait Strategies

Smart waiting for dynamic content:

```typescript
import { waitForNetworkIdle, waitForLoadingToFinish } from './helpers/utils';

await waitForNetworkIdle(page);
await waitForLoadingToFinish(page);
```

## 🐛 Debugging

### View Test Report

After running tests:

```bash
npx playwright show-report
```

### Debug Mode

Step through tests interactively:

```bash
npx playwright test --debug
npx playwright test auth.spec.ts --debug
```

### Headed Mode

See browser actions:

```bash
npx playwright test --headed
npx playwright test --headed --project=chromium
```

### View Traces

If a test fails, view the trace:

```bash
npx playwright show-trace test-results/.../trace.zip
```

### Enable Verbose Logging

```bash
DEBUG=pw:api npx playwright test
```

## 📊 Running Tests in Different Modes

### Development Mode

```bash
# Run with UI for debugging
npx playwright test --ui

# Run specific test with headed browser
npx playwright test users.spec.ts --headed

# Run single test
npx playwright test -g "should login successfully"
```

### CI/CD Mode

```bash
# Run all tests without opening browser
CI=true npx playwright test

# Generate report
npx playwright test --reporter=html
```

### Parallel Execution

```bash
# Run with 4 workers (not recommended for this suite)
npx playwright test --workers=4
```

## ⚠️ Common Issues & Solutions

### Issue: "authToken not found"

**Solution:** Ensure your test credentials are correct in `.env.test.local`

### Issue: "Navigation timeout"

**Solutions:**
- Check if backend API is running
- Check if frontend dev server is running
- Increase timeout in `playwright.config.ts`

### Issue: "Element not found"

**Solutions:**
- UI might have changed - update selectors
- Page might be loading - add wait strategies
- Check if you're testing the right page

### Issue: "Tests are flaky"

**Solutions:**
- Add proper wait strategies
- Use `waitForNetworkIdle()`
- Increase action/navigation timeouts
- Run tests sequentially (workers: 1)

### Issue: "Farm selection fails"

**Solutions:**
- Ensure test user has at least one farm
- Check farm loading time
- Verify select-farm page is accessible

## 📝 Best Practices

### 1. Use Fixtures

```typescript
import { test, expect } from './helpers/fixtures';

test('my test', async ({ authenticatedPage: page }) => {
  // Already logged in!
});
```

### 2. Add Proper Waits

```typescript
// ✅ Good
await page.waitForSelector('button', { state: 'visible' });
await page.click('button');

// ❌ Bad
await page.click('button'); // Might click before visible
```

### 3. Use Test Data

```typescript
import { generateTestData } from './helpers/utils';

const testData = generateTestData('user');
await page.fill('input[name="email"]', testData.email);
```

### 4. Clean Up

```typescript
test.beforeEach(async ({ page }) => {
  // Clean state before each test
  await page.context().clearCookies();
  await page.evaluate(() => localStorage.clear());
});
```

### 5. Descriptive Test Names

```typescript
// ✅ Good
test('should display error when creating user with duplicate email', async ({ page }) => {

// ❌ Bad
test('user error', async ({ page }) => {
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
    timeout-minutes: 60
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18

      - name: Install dependencies
        run: |
          cd webapp
          npm ci

      - name: Install Playwright Browsers
        run: |
          cd webapp
          npx playwright install --with-deps chromium

      - name: Run Playwright tests
        run: |
          cd webapp
          npm test
        env:
          TEST_EMAIL: ${{ secrets.TEST_EMAIL }}
          TEST_PASSWORD: ${{ secrets.TEST_PASSWORD }}
          NEXT_PUBLIC_API_URL: ${{ secrets.API_URL }}

      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: webapp/playwright-report/
          retention-days: 30
```

## 📞 Support & Troubleshooting

### Logs and Debugging

All test output is logged to console. For detailed logs:

```bash
DEBUG=pw:api npx playwright test
```

### Test Results

Results are saved in:
- `playwright-report/` - HTML report
- `test-results/` - Screenshots, videos, traces

### Getting Help

1. Check test output and error messages
2. View HTML report: `npx playwright show-report`
3. Enable debug mode: `npx playwright test --debug`
4. Check Playwright docs: https://playwright.dev

## 🔐 Security Notes

- Never commit `.env.test.local` file
- Use test-specific credentials
- Test credentials should have limited permissions
- Regularly rotate test user passwords
- Don't use production data in tests

## 📚 Additional Resources

- [Playwright Documentation](https://playwright.dev)
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Playwright API Reference](https://playwright.dev/docs/api/class-playwright)
- [Test README](./README.md) - Detailed test documentation
- [Getting Started Guide](./GETTING_STARTED.md) - Quick start guide

## 📄 License

This test suite is part of the Farm Management Application project.
