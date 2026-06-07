<div align="center">

# 🏥 Healthcare QA Intelligence Suite

**A production-grade end-to-end test automation framework for healthcare web applications**
*Playwright · TypeScript · Page Object Model · Allure Reporting · axe-core Accessibility · Section 508 / WCAG 2.1 AA*

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen?style=flat-square&logo=githubactions&logoColor=white)](.github/workflows/ci.yml)
[![Tests](https://img.shields.io/badge/tests-15%20passing-brightgreen?style=flat-square&logo=checkmarx&logoColor=white)](#)
[![Browsers](https://img.shields.io/badge/cross--browser-5%20targets-blue?style=flat-square&logo=googlechrome&logoColor=white)](#)
[![Accessibility](https://img.shields.io/badge/WCAG%202.1-AA%20compliant-success?style=flat-square&logo=accessibility&logoColor=white)](#)
[![Section 508](https://img.shields.io/badge/Section%20508-audited-informational?style=flat-square)](#)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](#)
[![Playwright](https://img.shields.io/badge/Playwright-1.44-2EAD33?style=flat-square&logo=playwright&logoColor=white)](#)
[![License](https://img.shields.io/badge/license-MIT-lightgrey?style=flat-square)](#)

</div>

---

## 📋 Overview

The **Healthcare QA Intelligence Suite** is a portfolio-grade automation framework built to mirror the realities of testing software in a regulated, high-stakes domain — healthcare. It exercises a mock HIPAA-styled patient portal (login → dashboard → patient search) and demonstrates the engineering practices that separate "tests that pass" from **a test suite an enterprise QA org could actually run in production**.

### What this project demonstrates

| Capability | How it's shown |
|---|---|
| 🎭 **Playwright + TypeScript** | Strict-mode TS, typed fixtures, path aliases, 5-browser/device matrix |
| 🏗️ **Page Object Model** | `BasePage` abstraction, semantic locators (`getByRole`/`getByLabel`/`getByTestId`), zero CSS-selector coupling |
| 🔁 **CI/CD with GitHub Actions** | Multi-job pipeline (lint → smoke → regression → a11y → report), matrix builds, scheduled nightly regression, auto-published Allure report on GitHub Pages |
| 📊 **Allure Reporting** | Epics/Features/Stories/Severity tagging, step-level traces, screenshot & JSON attachments, custom failure categories |
| ♿ **axe-core Accessibility Testing** | Automated WCAG 2.1 AA + Section 508 scans wired directly into the POM layer (`runSection508Scan()`) |
| 🔐 **Security & Compliance Awareness** | SQL-injection / XSS regression tests, HIPAA notice verification, PHI-masking utilities, PHI-in-URL guards |
| 🧪 **Realistic Test Design** | Tagged `@smoke`/`@regression` suites, typed user fixtures, pre-authenticated context fixtures, retry/helper utilities |

---

## 🗂️ Project Structure

```
healthcare-qa-suite/
├── .github/workflows/
│   └── ci.yml                      # Lint → Smoke → Regression → A11y → Allure-on-Pages pipeline
├── mock-server/
│   ├── login.html                  # WCAG-AA-audited HIPAA login page (skip links, MFA, live-region alerts)
│   └── dashboard.html              # Patient dashboard (search, alerts panel, role badges, table)
├── pages/                          # Page Object Model layer
│   ├── BasePage.ts                 #   ↳ shared nav, axe scans, Allure steps/attachments
│   ├── LoginPage.ts                #   ↳ login, MFA, HIPAA notice, error-state assertions
│   └── DashboardPage.ts            #   ↳ patient search, role badge, alerts, logout
├── tests/
│   ├── auth/login.spec.ts          # Happy path, invalid creds, validation, lockout, XSS/SQLi, keyboard nav
│   ├── patient/patientSearch.spec.ts # Search results, empty state, PHI-in-URL guard
│   └── accessibility/loginA11y.spec.ts # axe-core WCAG 2.1 AA / Section 508 scans + manual a11y checks
├── utils/
│   ├── testHelpers.ts              # retry(), maskPHI(), waitForApiResponse(), clearAuthState()
│   ├── accessibilityReporter.ts    # axe result parsing, severity thresholds, Allure attachment
│   └── authFixtures.ts             # Extended test() — pre-authenticated context fixture
├── test-data/users.ts              # Typed user fixtures (4 roles + locked + invalid — no real PII)
├── playwright.config.ts            # 5-project matrix, Allure reporter, auto-start mock server
├── CLAUDE.md                       # Project conventions for AI-assisted contributions
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 18
- npm

### Installation

```bash
git clone https://github.com/<your-username>/healthcare-qa-suite.git
cd healthcare-qa-suite
npm install
npx playwright install --with-deps
```

### Running tests

```bash
# Run the full suite (all browsers, headless)
npm test

# Run only smoke tests (fast critical-path gate)
npm run test:smoke

# Run only the accessibility / Section 508 suite
npm run test:a11y

# Run a specific feature area
npm run test:auth
npm run test:patient

# Run headed, for visual debugging
npm run test:headed

# Step through interactively
npm run test:debug
```

The mock healthcare portal (`mock-server/`) is started automatically by Playwright's `webServer` config — no separate setup required. To serve it standalone:

```bash
npm run serve:mock      # → http://localhost:3000
```

### Generating the Allure report

```bash
npm run report          # generates allure-report/ and opens it in your browser
```

---

## 📈 Sample Allure Report

> **Screenshot placeholder** — replace this block with an actual capture of your generated Allure dashboard (Overview, Suites, Graphs, and Timeline tabs are great choices).

```
docs/
└── allure-report-preview.png
```

```markdown
![Allure Report Overview](docs/allure-report-preview.png)
```

The CI pipeline auto-publishes a live Allure report to **GitHub Pages** on every merge to `main`:

```
https://<your-username>.github.io/healthcare-qa-suite/
```

It includes pass/fail trend history, severity breakdowns, step-by-step execution traces, screenshots on failure, and dedicated failure categories for **Accessibility Violations** and **Authentication Failures**.

---

## 🛠️ Tech Stack

<div align="left">

<img src="https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white" />
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
<img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white" />
<img src="https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white" />
<img src="https://img.shields.io/badge/Allure_Report-FF5252?style=for-the-badge&logo=qameta&logoColor=white" />
<img src="https://img.shields.io/badge/axe--core-663399?style=for-the-badge&logo=deque&logoColor=white" />
<img src="https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white" />
<img src="https://img.shields.io/badge/WCAG_2.1_AA-005A9C?style=for-the-badge&logo=accessibility&logoColor=white" />

</div>

| Layer | Tools |
|---|---|
| Test runner & assertions | Playwright Test, TypeScript (strict mode) |
| Design pattern | Page Object Model (`BasePage` → feature pages) |
| Reporting | Allure (`allure-playwright`), HTML, JUnit |
| Accessibility | `@axe-core/playwright`, `axe-core` |
| CI/CD | GitHub Actions, GitHub Pages |
| Linting & types | ESLint + `@typescript-eslint`, `tsc --noEmit` |
| Mock app | Static HTML/CSS/JS served via `http-server` |

---

## 🏥 Why This Matters for Healthcare QA

Healthcare software isn't just "software that happens to be used by hospitals" — it operates under **HIPAA**, **Section 508 / ADA accessibility mandates**, and **zero-tolerance expectations around PHI exposure and security**. A QA strategy that doesn't account for these realities isn't enterprise-ready. This project is built around that premise:

- **Accessibility is not optional.** Clinicians, patients, and administrative staff include users who rely on screen readers, keyboard navigation, and high-contrast displays. This suite runs **automated WCAG 2.1 AA / Section 508 scans on every PR** — not as an afterthought, but as a release gate, with a documented contrast audit (every text/background pair computed against the W3C luminance formula, not eyeballed).
- **PHI handling is tested, not assumed.** Dedicated checks confirm that protected health information never leaks into URLs, that test fixtures use clearly-fake `@healthcorp.test` domains, and utilities like `maskPHI()` model how sensitive data should be handled in logs and reports.
- **Security regressions are caught early.** SQL-injection and XSS attempts against the login form are first-class regression tests — because in healthcare, an authentication bypass isn't an inconvenience, it's a breach disclosure.
- **Compliance artifacts are traceable.** Every test is tagged with Allure epics/features/stories/severities, producing an audit trail that maps directly to the kind of evidence compliance and security teams are asked to produce.
- **CI/CD reflects real release discipline.** Smoke tests gate every PR; full cross-browser regression and nightly scheduled runs catch what fast checks miss; Allure reports are published automatically so that QA, engineering, and compliance stakeholders share one source of truth.

In short: this isn't a demo that merely *clicks buttons*. It's a framework designed the way a QA engineer would build one for a system where a missed bug can mean a compliance violation — or worse, a patient-safety issue.

---

<div align="center">

**Built as a demonstration of production-grade QA engineering practices.**
*Mock data only — no real patient information is used or stored anywhere in this repository.*

</div>
