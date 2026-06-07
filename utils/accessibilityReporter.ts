import { AxeResults, Result } from 'axe-core';
import { allure } from 'allure-playwright';

export type A11ySeverity = 'critical' | 'serious' | 'moderate' | 'minor';

export interface A11yReport {
  totalViolations: number;
  bySeverity: Record<A11ySeverity, Result[]>;
  passCount: number;
  incompleteCount: number;
}

/** Parse axe results into a structured report and attach it to Allure. */
export async function reportAccessibilityResults(results: AxeResults): Promise<A11yReport> {
  const bySeverity: Record<A11ySeverity, Result[]> = {
    critical: [],
    serious: [],
    moderate: [],
    minor: [],
  };

  for (const violation of results.violations) {
    const impact = (violation.impact ?? 'minor') as A11ySeverity;
    bySeverity[impact].push(violation);
  }

  const report: A11yReport = {
    totalViolations: results.violations.length,
    bySeverity,
    passCount: results.passes.length,
    incompleteCount: results.incomplete.length,
  };

  // Attach detailed JSON to Allure
  await allure.attachment(
    'Accessibility Scan Results',
    JSON.stringify({ violations: results.violations, passes: results.passes }, null, 2),
    'application/json',
  );

  // Human-readable summary
  if (results.violations.length > 0) {
    const summary = results.violations
      .map(v => [
        `Rule: ${v.id}`,
        `Impact: ${v.impact}`,
        `Description: ${v.description}`,
        `Help: ${v.helpUrl}`,
        `Affected nodes: ${v.nodes.length}`,
        '---',
      ].join('\n'))
      .join('\n');

    await allure.attachment('Violation Summary', summary, 'text/plain');
  }

  return report;
}

/** Assert no violations at or above the given severity level. */
export function assertNoViolationsAbove(report: A11yReport, threshold: A11ySeverity): void {
  const severityOrder: A11ySeverity[] = ['critical', 'serious', 'moderate', 'minor'];
  const thresholdIndex = severityOrder.indexOf(threshold);
  const violating = severityOrder
    .slice(0, thresholdIndex + 1)
    .flatMap(s => report.bySeverity[s]);

  if (violating.length > 0) {
    const msg = violating
      .map(v => `[${v.impact}] ${v.id}: ${v.description}`)
      .join('\n');
    throw new Error(`${violating.length} accessibility violation(s) at or above "${threshold}":\n${msg}`);
  }
}
