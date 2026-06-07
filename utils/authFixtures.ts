import { test as base, BrowserContext } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { TEST_USERS } from '../test-data/users';

export type AuthFixtures = {
  authenticatedContext: BrowserContext;
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
};

/**
 * Extended test fixture that provides pre-authenticated context and
 * typed page objects for every test that imports it.
 */
export const test = base.extend<AuthFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },

  authenticatedContext: async ({ browser }, use) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    const loginPage = new LoginPage(page);

    await loginPage.navigate();
    await loginPage.login(TEST_USERS.clinician.username, TEST_USERS.clinician.password);

    // Save storage state so downstream tests skip login
    await context.storageState({ path: 'test-results/.auth/clinician.json' });
    await page.close();

    await use(context);
    await context.close();
  },
});

export { expect } from '@playwright/test';
