import { test, expect } from '@playwright/test';
import { allure } from 'allure-playwright';
import { LoginPage } from '../../pages/LoginPage';
import { reportAccessibilityResults, assertNoViolationsAbove } from '../../utils/accessibilityReporter';

test.describe('Accessibility — Login Page (Section 508 / WCAG 2.1 AA)', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    await allure.epic('Accessibility');
    await allure.feature('Section 508 Compliance');

    loginPage = new LoginPage(page);
    await loginPage.navigate();
  });

  test('@smoke — login page has zero critical/serious accessibility violations', async () => {
    await allure.story('WCAG 2.1 AA — Login');
    await allure.severity('critical');

    const results = await loginPage.runSection508Scan();
    const report = await reportAccessibilityResults(results);

    assertNoViolationsAbove(report, 'serious');
  });

  test('@regression — all form inputs have associated labels', async ({ page }) => {
    await allure.story('Form Accessibility');

    // Every input must have an accessible name
    const inputs = page.locator('input:not([type="hidden"])');
    const count = await inputs.count();

    for (let i = 0; i < count; i++) {
      const input = inputs.nth(i);
      const accessibleName = await input.evaluate(el => {
        const id = el.getAttribute('id');
        const label = id ? document.querySelector(`label[for="${id}"]`) : null;
        const ariaLabel = el.getAttribute('aria-label');
        const ariaLabelledBy = el.getAttribute('aria-labelledby');
        return !!(label || ariaLabel || ariaLabelledBy);
      });
      expect(accessibleName, `Input #${i} must have an accessible name`).toBe(true);
    }
  });

  test('@regression — color contrast meets WCAG AA ratio', async () => {
    await allure.story('Color Contrast');

    const results = await loginPage.runAccessibilityScan({ tags: ['wcag2aa'] });
    const contrastViolations = results.violations.filter(v => v.id === 'color-contrast');

    if (contrastViolations.length > 0) {
      const details = contrastViolations
        .flatMap(v => v.nodes)
        .map(n => n.html)
        .join('\n');
      throw new Error(`Color contrast violations:\n${details}`);
    }
  });

  test('@regression — page has exactly one <h1> landmark', async ({ page }) => {
    await allure.story('Document Structure');

    const h1Count = await page.locator('h1').count();
    expect(h1Count).toBe(1);
  });

  test('@regression — skip-to-content link is present', async ({ page }) => {
    await allure.story('Keyboard Navigation');

    // Press Tab once — the first focusable element should be a skip link
    await page.keyboard.press('Tab');
    const focused = page.locator(':focus');
    const href = await focused.getAttribute('href');
    expect(href).toMatch(/^#/);
  });

  test('@regression — error messages are announced to screen readers', async ({ page }) => {
    await allure.story('Screen Reader Accessibility');

    await loginPage.login('bad@user.test', 'wrongpass');

    const alert = page.getByRole('alert');
    await expect(alert).toBeVisible();
    // role="alert" triggers live-region announcement automatically
    await expect(alert).toHaveAttribute('role', 'alert');
  });
});
