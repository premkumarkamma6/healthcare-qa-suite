import { Page, expect } from '@playwright/test';
import { allure } from 'allure-playwright';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  readonly path = '/dashboard.html';

  private get welcomeBanner()      { return this.page.getByTestId('welcome-banner'); }
  private get patientSearchInput() { return this.page.getByRole('searchbox', { name: /search patients/i }); }
  private get navigationMenu()     { return this.page.getByRole('navigation', { name: /main/i }); }
  private get logoutButton()       { return this.page.getByRole('button', { name: /log out/i }); }
  private get alertsPanel()        { return this.page.getByTestId('alerts-panel'); }
  private get patientListTable()   { return this.page.getByRole('table', { name: /patients/i }); }
  private get userRoleBadge()      { return this.page.getByTestId('user-role'); }

  async expectDashboardVisible(): Promise<void> {
    await allure.step('Verify dashboard is loaded', async () => {
      await expect(this.welcomeBanner).toBeVisible();
      await expect(this.navigationMenu).toBeVisible();
    });
  }

  async expectWelcomeMessage(username: string): Promise<void> {
    await expect(this.welcomeBanner).toContainText(username);
  }

  async searchPatient(query: string): Promise<void> {
    await allure.step(`Search for patient: ${query}`, async () => {
      await this.patientSearchInput.fill(query);
      await this.page.keyboard.press('Enter');
    });
  }

  async logout(): Promise<void> {
    await allure.step('Logout', async () => {
      await this.clickButton(this.logoutButton, 'Log Out');
    });
  }

  async getUserRole(): Promise<string> {
    return this.userRoleBadge.innerText();
  }

  async expectAlertsPanel(): Promise<void> {
    await expect(this.alertsPanel).toBeVisible();
  }

  async getPatientRowCount(): Promise<number> {
    const rows = this.patientListTable.getByRole('row');
    const count = await rows.count();
    return count - 1; // subtract header row
  }
}
