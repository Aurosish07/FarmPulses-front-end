# Getting Started with Playwright Tests

## ✅ Improved Playwright Test Suite!

The Playwright test suite has been upgraded with robust error handling, better selectors, and comprehensive coverage for all pages of your farm management application.

### 🎯 New Improvements

- ✅ **Smart Authentication Flow** - Automatically handles select-farm page
- ✅ **Robust Selectors** - Multiple fallback selectors for reliability
- ✅ **Better Wait Strategies** - Handles dynamic content loading
- ✅ **Error Handling** - Graceful degradation and retries
- ✅ **Helper Utilities** - Reusable functions for common operations
- ✅ **Enhanced Config** - Better timeouts and retry logic

## 🚀 Quick Start

### 1. Set Up Test Credentials

Create `.env.test.local` file in the `webapp` directory:

```bash
cp .env.test .env.test.local
```

Edit `.env.test.local` with your test credentials:

```env
TEST_EMAIL=your-admin@email.com
TEST_PASSWORD=your-password
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 2. Make Sure Servers are Running

- **Backend API**: Should be running on `http://localhost:8000`
- **Frontend**: Should be running on `http://localhost:3000` (or will start automatically)

### 3. Run Tests

```bash
# Run all tests (currently Chromium only)
npm test

# Run tests in UI mode (recommended for development)
npm run test:ui

# Run tests in headed mode (see the browser)
npm run test:headed

# Run specific test file
npx playwright test users.spec.ts
npx playwright test tasks.spec.ts
npx playwright test transactions.spec.ts
npx playwright test dashboard.spec.ts
npx playwright test auth.spec.ts
```

## 📊 Test Results

After running tests, Playwright generates an HTML report. View it with:

```bash
npm run test:report
```

## 🎯 What's Tested

### ✅ Authentication (4 tests)
- Login with valid/invalid credentials
- Logout
- Protected route redirects

### ✅ Users Management (10 tests)
- List display with pagination
- Create new user
- View user details
- Edit user information
- Table validation
- Navigation flows

### ✅ Tasks Management (11 tests)
- List display with filters
- Create new task
- View task details
- Edit task
- Date range filtering
- Sorting functionality
- Status indicators

### ✅ Transactions Management (14 tests)
- Income/Expense tabs
- Create transactions
- View/Edit transactions
- Statistics display
- Filtering and sorting
- Pagination

### ✅ Dashboard (14 tests)
- Statistics cards
- Charts and graphs
- Navigation to all pages
- Responsive design
- Error handling

## 🌐 Browser Support

Currently configured for **Chromium** only. To test on other browsers:

### Install Firefox
```bash
npx playwright install firefox
```
Then uncomment Firefox in `playwright.config.ts`

### Install WebKit (Safari)
```bash
npx playwright install webkit
```
Then uncomment WebKit in `playwright.config.ts`

## 🐛 Debugging

### Run in Debug Mode
```bash
npm run test:debug
```

### Run Single Test in Debug
```bash
npx playwright test users.spec.ts --debug
```

### View Test Trace (for failed tests)
```bash
npx playwright show-trace trace.zip
```

## 📝 Writing New Tests

Create a new test file in `tests/` directory:

```typescript
import { test, expect } from './helpers/fixtures';

test.describe('My Feature', () => {
  test('should do something', async ({ authenticatedPage: page }) => {
    await page.goto('/my-page');
    await expect(page.locator('h1')).toBeVisible();
  });
});
```

## 🔄 CI/CD Integration

Tests are ready for CI/CD. Example GitHub Actions workflow is provided in `tests/README.md`.

## 📚 Documentation

Full documentation available in [tests/README.md](./README.md)

## ⚡ Tips

1. **Use UI Mode**: `npm run test:ui` gives you a visual interface to run and debug tests
2. **Run Specific Tests**: Use `.only()` to run a single test during development
   ```typescript
   test.only('should do something', async ({ authenticatedPage: page }) => {
   ```
3. **Skip Tests**: Use `.skip()` to temporarily skip tests
4. **View Reports**: Always check the HTML report for detailed test results

## 🎉 You're Ready!

Your test suite is fully set up and ready to use. Start with:

```bash
npm run test:ui
```

This opens an interactive UI where you can see all tests, run them selectively, and debug issues visually.

Happy Testing! 🚀
