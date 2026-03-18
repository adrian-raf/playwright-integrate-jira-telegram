import { Locator, Page } from '@playwright/test';

/**
 * NavigationComponent encapsulates the top navigation bar interactions.
 * This is a shared component used across all pages — not a page object itself.
 *
 * Usage: Compose into page objects via `readonly nav: NavigationComponent`.
 */
export class NavigationComponent {
  readonly page: Page;

  // Navigation links
  readonly homeLink: Locator;
  readonly productsLink: Locator;
  readonly cartLink: Locator;
  readonly signupLoginLink: Locator;
  readonly contactUsLink: Locator;
  readonly testCasesLink: Locator;
  readonly logoutLink: Locator;
  readonly deleteAccountLink: Locator;
  readonly loggedInAsText: Locator;

  constructor(page: Page) {
    this.page = page;
    this.homeLink = page.getByRole('link', { name: ' Home' });
    this.productsLink = page.getByRole('link', { name: ' Products' });
    this.cartLink = page.getByRole('link', { name: ' Cart' });
    this.signupLoginLink = page.getByRole('link', { name: ' Signup / Login' });
    this.contactUsLink = page.getByRole('link', { name: ' Contact us' });
    this.testCasesLink = page.getByRole('link', { name: 'Test Cases', exact: true });
    this.logoutLink = page.getByRole('link', { name: ' Logout' });
    this.deleteAccountLink = page.getByRole('link', { name: ' Delete Account' });
    this.loggedInAsText = page.locator('li:has-text("Logged in as")');
  }

  async clickHome() {
    await this.homeLink.click();
  }

  async clickProducts() {
    await this.productsLink.click();
  }

  async clickCart() {
    await this.cartLink.click();
  }

  async clickSignupLogin() {
    await this.signupLoginLink.click();
  }

  async clickContactUs() {
    await this.contactUsLink.click();
  }

  async clickTestCases() {
    await this.testCasesLink.click();
  }

  async clickLogout() {
    await this.logoutLink.click();
  }

  async clickDeleteAccount() {
    await this.deleteAccountLink.click();
  }

  /** Returns the logged-in user's display text (e.g. "Logged in as username"). */
  async getLoggedInUserText(): Promise<string> {
    await this.loggedInAsText.waitFor({ state: 'visible' });
    return await this.loggedInAsText.innerText();
  }
}
