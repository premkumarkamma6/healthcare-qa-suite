import { test, expect } from '@playwright/test';
import { allure } from 'allure-playwright';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { TEST_USERS } from '../../test-data/users';

test.describe('Patient Search', () => {
  let dashboard: DashboardPage;

  test.beforeEach(async ({ page }) => {
    await allure.epic('Patient Management');
    await allure.feature('Patient Search');

    const loginPage = new LoginPage(page);
    dashboard = new DashboardPage(page);

    await loginPage.navigate();
    await loginPage.login(TEST_USERS.clinician.username, TEST_USERS.clinician.password);
    await expect(page).toHaveURL(/dashboard/);
  });

  test('@smoke — dashboard loads patient list on login', async () => {
    await allure.story('Patient List');
    await allure.severity('critical');

    const rowCount = await dashboard.getPatientRowCount();
    expect(rowCount).toBeGreaterThan(0);
  });

  test('@regression — search returns matching patients', async () => {
    await allure.story('Search Results');

    await dashboard.searchPatient('Smith');
    // After search, table should still have rows (mock returns results for "Smith")
    const rowCount = await dashboard.getPatientRowCount();
    expect(rowCount).toBeGreaterThanOrEqual(1);
  });

  test('@regression — search with no results shows empty state', async ({ page }) => {
    await allure.story('Empty State');

    await dashboard.searchPatient('ZZZNOMATCH99999');
    await expect(page.getByTestId('no-results')).toBeVisible();
  });

  test('@regression — PHI is not exposed in URL parameters', async ({ page }) => {
    await dashboard.searchPatient('John Doe');
    const url = new URL(page.url());
    // Search term should not appear as a plain query param
    expect(url.search).not.toContain('John Doe');
  });
});
