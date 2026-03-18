import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { NavigationComponent } from './NavigationComponent';

/**
 * LoginPage handles interactions on the Login & Signup entry page.
 * URL: /login
 *
 * This page contains two forms:
 * - Login form (email + password)
 * - Signup form (name + email) — leads to the full SignupPage
 */
export class LoginPage extends BasePage {
  readonly nav: NavigationComponent;

  // Login form locators
  readonly loginEmailInput: Locator;
  readonly loginPasswordInput: Locator;
  readonly loginButton: Locator;
  readonly loginErrorMsg: Locator;
  readonly loginFormTitle: Locator;

  // Signup form locators
  readonly signupNameInput: Locator;
  readonly signupEmailInput: Locator;
  readonly signupButton: Locator;
  readonly signupErrorMsg: Locator;
  readonly signupFormTitle: Locator;

  // General
  readonly loggedInAsUserText: Locator;

  constructor(page: Page) {
    super(page);
    this.nav = new NavigationComponent(page);

    // Login form
    this.loginEmailInput = page.locator('[data-qa="login-email"]');
    this.loginPasswordInput = page.locator('[data-qa="login-password"]');
    this.loginButton = page.locator('[data-qa="login-button"]');
    this.loginErrorMsg = page.locator('form[action="/login"] p');
    this.loginFormTitle = page.getByText('Login to your account');

    // Signup form
    this.signupNameInput = page.locator('[data-qa="signup-name"]');
    this.signupEmailInput = page.locator('[data-qa="signup-email"]');
    this.signupButton = page.locator('[data-qa="signup-button"]');
    this.signupErrorMsg = page.locator('form[action="/signup"] p');
    this.signupFormTitle = page.getByText('New User Signup!');

    // General
    this.loggedInAsUserText = page.locator(`a:has-text("Logged in as")`);
  }

  /** Navigates to the /login page. */
  async goto() {
    await this.navigate('/login');
  }

  /** Fills the login form and submits it. */
  async login(email: string, password: string) {
    await this.fillInput(this.loginEmailInput, email);
    await this.fillInput(this.loginPasswordInput, password);
    await this.clickElement(this.loginButton);
  }

  /** Fills the signup entry form (name + email) and submits it. */
  async signup(name: string, email: string) {
    await this.fillInput(this.signupNameInput, name);
    await this.fillInput(this.signupEmailInput, email);
    await this.clickElement(this.signupButton);
  }
}
