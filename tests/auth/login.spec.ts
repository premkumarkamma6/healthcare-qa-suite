import { test, expect } from '@playwright/test';
import { allure } from 'allure-playwright';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { TEST_USERS, LOCKED_USER } from '../../test-data/users';

test.describe('Authentication — Login', () => {
  let loginPage: LoginPage;
  let dashboardPage: DashboardPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);

    await allure.epic('Authentication');
    await allure.feature('Login');
    await loginPage.navigate();
  });

  test('@smoke — valid clinician credentials redirect to dashboard', async ({ page }) => {
    await allure.story('Successful Login');
    await allure.severity('critical');

    const { username, password, displayName } = TEST_USERS.clinician;

    await loginPage.login(username, password);

    await expect(page).toHaveURL(/dashboard/);
    await dashboardPage.expectDashboardVisible();
    await dashboardPage.expectWelcomeMessage(displayName);
  });

  test('@regression — invalid credentials show error banner', async () => {
    await allure.story('Failed Login');
    await allure.severity('critical');

    const { username, password } = TEST_USERS.invalidUser;
    await loginPage.login(username, password);
    await loginPage.expectErrorMessage(/invalid username or password/i);
  });

  test('@regression — empty username shows validation error', async () => {
    await allure.story('Input Validation');

    await loginPage.login('', TEST_USERS.clinician.password);
    await loginPage.expectErrorMessage(/username is required/i);
  });

  test('@regression — empty password shows validation error', async () => {
    await allure.story('Input Validation');

    await loginPage.login(TEST_USERS.clinician.username, '');
    await loginPage.expectErrorMessage(/password is required/i);
  });

  test('@regression — locked account shows account-locked message', async () => {
    await allure.story('Account Lockout');
    await allure.severity('critical');

    await loginPage.login(LOCKED_USER.username, LOCKED_USER.password);
    await loginPage.expectErrorMessage(/account.*locked/i);
  });

  test('@regression — HIPAA notice is displayed on login page', async () => {
    await allure.story('HIPAA Compliance');
    await allure.severity('normal');

    await loginPage.expectHipaaNoticeVisible();
  });

  test('@regression — SQL injection in username is rejected safely', async () => {
    await allure.story('Security');
    await allure.severity('critical');

    await loginPage.login("' OR '1'='1", 'anything');
    await loginPage.expectErrorMessage(/invalid username or password/i);
  });

  test('@regression — XSS in username field is sanitized', async ({ page }) => {
    await allure.story('Security');
    await allure.severity('critical');

    let alertFired = false;
    page.on('dialog', () => { alertFired = true; });

    await loginPage.login('<script>alert("xss")</script>', 'anything');

    expect(alertFired).toBe(false);
  });

  test('@regression — login form is keyboard-navigable', async ({ page }) => {
    await allure.story('Accessibility');

    // Tab through form elements and submit with Enter.
    // First Tab stop is the "Skip to main content" link (correct a11y behavior),
    // so we tab past it before reaching the username field.
    await page.keyboard.press('Tab'); // focus skip-to-content link
    await page.keyboard.press('Tab'); // focus username
    await page.keyboard.type(TEST_USERS.clinician.username);
    await page.keyboard.press('Tab'); // focus password
    await page.keyboard.type(TEST_USERS.clinician.password);
    await page.keyboard.press('Tab'); // focus submit button
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/dashboard/);
  });
});
