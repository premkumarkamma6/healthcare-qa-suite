# Healthcare QA Intelligence Suite — Project Conventions

## Stack
- **Test runner**: Playwright 1.44+ with TypeScript
- **Reporting**: Allure 3 (`allure-playwright`) + HTML + JUnit
- **Accessibility**: axe-core via `@axe-core/playwright`
- **CI**: GitHub Actions (`.github/workflows/ci.yml`)
- **Mock server**: static HTML served by `http-server` on port 3000

## Project layout
```
tests/
  auth/           — login, logout, session, MFA
  patient/        — search, CRUD, PHI access
  accessibility/  — axe-core / Section 508 scans
pages/            — Page Object Model classes (one per app page)
utils/
  testHelpers.ts        — generic helpers (retry, maskPHI, etc.)
  accessibilityReporter.ts — axe result parsing + Allure attachment
  authFixtures.ts       — extended test() with pre-auth context
test-data/
  users.ts        — typed user fixtures (never real credentials)
mock-server/      — standalone HTML pages for offline testing
```

## Running tests
```bash
npm test                     # all tests, all browsers (headless)
npm run test:smoke           # @smoke tagged tests only
npm run test:a11y            # accessibility suite only
npm run test:headed          # headed Chrome for debugging
npm run serve:mock           # start mock server on :3000
npm run report               # generate + open Allure report
```

## Conventions

### Tags — every test must carry exactly one of:
- `@smoke` — critical happy path, runs on every PR
- `@regression` — full regression, runs on merge + nightly

### Allure metadata — required in every `test.describe` block:
```ts
await allure.epic('Authentication');
await allure.feature('Login');
await allure.story('Successful Login');
await allure.severity('critical'); // critical | normal | minor
```

### Page Object Model rules:
- One class per page, extends `BasePage`
- Locators are **private getters**, never stored as instance fields
- Prefer `getByRole` / `getByLabel` / `getByTestId` — never CSS class selectors
- Wrap multi-step flows in `allure.step()` for readable reports
- Never add `waitForTimeout()` — use `waitFor({ state })` or `expect` with built-in retry

### PHI / security:
- Test data uses `@healthcorp.test` domain — never real PII
- Mask any PHI before logging with `maskPHI()` from `utils/testHelpers.ts`
- SQL injection + XSS tests live in `tests/auth/login.spec.ts` under the Security story

### Accessibility:
- Every new page POM must expose `runSection508Scan()` via `BasePage`
- A11y tests assert **zero critical/serious violations** (`assertNoViolationsAbove('serious')`)
- Attach full axe results JSON to Allure via `reportAccessibilityResults()`

### Adding a new page under test:
1. Create `pages/MyPage.ts` extending `BasePage`
2. Add happy-path E2E test in `tests/<feature>/myPage.spec.ts`
3. Add an accessibility test in `tests/accessibility/myPageA11y.spec.ts`
4. Export the page class from `pages/index.ts` (create if missing)

### TypeScript:
- `strict: true` — no `any`, no implicit returns
- Path aliases: `@pages/*`, `@utils/*`, `@test-data/*`
- Run `npm run typecheck` before committing

## Environment variables
Copy `.env.local.example` → `.env.local` and fill in values.
Never commit `.env.local`.

| Variable   | Default                  | Purpose                     |
|------------|-------------------------|-----------------------------|
| `BASE_URL` | `http://localhost:3000`  | Mock server or staging URL  |
