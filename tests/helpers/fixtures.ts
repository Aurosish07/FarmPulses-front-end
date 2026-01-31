import { test as base } from '@playwright/test';
import { login } from './auth';

type AuthFixtures = {
  authenticatedPage: any;
};

export const test = base.extend<AuthFixtures>({
  authenticatedPage: async ({ page }:any, use:any) => {
    // Login before each test
    await login(page);
    // Use the authenticated page in the test
    await use(page);
  },
});

export { expect } from '@playwright/test';
