import { Page, BrowserContext } from '@playwright/test';
import { allure } from 'allure-playwright';

/** Attach a JSON object to the Allure report for debugging. */
export async function attachJson(name: string, data: unknown): Promise<void> {
  await allure.attachment(name, JSON.stringify(data, null, 2), 'application/json');
}

/** Retry a flaky async operation up to `maxAttempts` times. */
export async function retry<T>(
  fn: () => Promise<T>,
  maxAttempts = 3,
  delayMs = 500,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts) await new Promise(r => setTimeout(r, delayMs * attempt));
    }
  }
  throw lastError;
}

/** Clear auth state: cookies + localStorage for a clean session. */
export async function clearAuthState(context: BrowserContext): Promise<void> {
  await context.clearCookies();
  const pages = context.pages();
  for (const page of pages) {
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  }
}

/** Mask a PHI string in logs (replaces middle chars with asterisks). */
export function maskPHI(value: string): string {
  if (value.length <= 4) return '****';
  return value[0] + '*'.repeat(value.length - 2) + value[value.length - 1];
}

/** Generate a random 6-digit MFA code (for mock server usage). */
export function generateMfaCode(): string {
  return Math.floor(100_000 + Math.random() * 900_000).toString();
}

/** Wait for a network response matching a URL pattern, with a timeout. */
export async function waitForApiResponse(
  page: Page,
  urlPattern: string | RegExp,
  timeoutMs = 10_000,
) {
  return page.waitForResponse(
    res => {
      const url = res.url();
      return typeof urlPattern === 'string'
        ? url.includes(urlPattern)
        : urlPattern.test(url);
    },
    { timeout: timeoutMs },
  );
}

/** Format a Date as YYYY-MM-DD for test data consistency. */
export function toISODate(date: Date = new Date()): string {
  return date.toISOString().split('T')[0];
}
