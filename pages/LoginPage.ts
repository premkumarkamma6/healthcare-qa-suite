import { Page, expect } from '@playwright/test';
import { allure } from 'allure-playwright';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly path = '/login.html';

  // Locators — prefer role/label selectors for accessibility alignment
  private get usernameInput() { return this.page.getByLabel('Username'); }
  private get passwordInput() { return this.page.getByLabel('Password'); }
  private get loginButton()   { return this.page.getByRole('button', { name: /sign in/i }); }
  private get errorBanner()   { return this.page.getByRole('alert'); }
  private get forgotPasswordLink() { return this.page.getByRole('link', { name: /forgot password/i }); }
  private get rememberMeCheckbox() { return this.page.getByRole('checkbox', { name: /remember me/i }); }
  private get hipaaNotice()   { return this.page.getByTestId('hipaa-notice'); }
  private get mfaCodeInput()  { return this.page.getByLabel('Verification Code'); }
  private get mfaSubmitBtn()  { return this.page.getByRole('button', { name: /verify/i }); }

  async login(username: string, password: string): Promise<void> {
    await allure.step(`Login as ${username}`, async () => {
      await this.fillField(this.usernameInput, username, 'Username');
      await this.fillField(this.passwordInput, password, 'Password');
      await this.clickButton(this.loginButton, 'Sign In');
    });
  }

  async loginWithMFA(username: string, password: string, mfaCode: string): Promise<void> {
    await this.login(username, password);
    await allure.step('Complete MFA verification', async () => {
      await this.mfaCodeInput.waitFor({ state: 'visible' });
      await this.fillField(this.mfaCodeInput, mfaCode, 'MFA Code');
      await this.clickButton(this.mfaSubmitBtn, 'Verify');
    });
  }

  async getErrorMessage(): Promise<string> {
    await this.errorBanner.waitFor({ state: 'visible' });
    return this.errorBanner.innerText();
  }

  async expectErrorMessage(expected: string | RegExp): Promise<void> {
    await expect(this.errorBanner).toBeVisible();
    await expect(this.errorBanner).toContainText(expected);
  }

  async expectHipaaNoticeVisible(): Promise<void> {
    await expect(this.hipaaNotice).toBeVisible();
  }

  async expectLoginFormVisible(): Promise<void> {
    await expect(this.usernameInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeEnabled();
  }

  async toggleRememberMe(): Promise<void> {
    await this.rememberMeCheckbox.click();
  }

  async clickForgotPassword(): Promise<void> {
    await this.clickButton(this.forgotPasswordLink, 'Forgot Password');
  }

  async expectPageTitle(title: string): Promise<void> {
    await expect(this.page).toHaveTitle(title);
  }
}
