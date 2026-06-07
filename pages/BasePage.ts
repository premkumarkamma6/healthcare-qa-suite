import { Page, Locator, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { allure } from 'allure-playwright';

export abstract class BasePage {
  protected readonly page: Page;
  abstract readonly path: string;

  constructor(page: Page) {
    this.page = page;
  }

  async navigate(): Promise<void> {
    await allure.step(`Navigate to ${this.path}`, async () => {
      await this.page.goto(this.path);
    });
  }

  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }

  async takeScreenshot(name: string): Promise<void> {
    const buffer = await this.page.screenshot({ fullPage: true });
    await allure.attachment(name, buffer, 'image/png');
  }

  /**
   * Runs axe-core accessibility scan and returns violations.
   * Use in dedicated a11y tests; also callable from any page for spot checks.
   */
  async runAccessibilityScan(options?: { tags?: string[]; selector?: string }) {
    const builder = new AxeBuilder({ page: this.page });

    if (options?.tags) builder.withTags(options.tags);
    if (options?.selector) builder.include(options.selector);

    const results = await builder.analyze();
    return results;
  }

  /** Section 508 / WCAG 2.1 AA scan — shorthand used in a11y tests */
  async runSection508Scan() {
    return this.runAccessibilityScan({ tags: ['wcag2a', 'wcag2aa', 'section508'] });
  }

  async expectNoAccessibilityViolations(options?: { tags?: string[] }): Promise<void> {
    await allure.step('Assert zero accessibility violations', async () => {
      const results = await this.runAccessibilityScan(options);
      if (results.violations.length > 0) {
        const summary = results.violations
          .map(v => `[${v.impact}] ${v.id}: ${v.description} (${v.nodes.length} node(s))`)
          .join('\n');
        throw new Error(`Accessibility violations found:\n${summary}`);
      }
    });
  }

  protected async fillField(locator: Locator, value: string, label: string): Promise<void> {
    await allure.step(`Fill "${label}" with value`, async () => {
      await locator.clear();
      await locator.fill(value);
    });
  }

  protected async clickButton(locator: Locator, label: string): Promise<void> {
    await allure.step(`Click "${label}"`, async () => {
      await locator.click();
    });
  }
}
