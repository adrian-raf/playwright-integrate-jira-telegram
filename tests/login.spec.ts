import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

test.describe('Login Functionality', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  // --- POSITIVE TESTS ---

  test('should display login and signup forms on login page @positive', async () => {
    await expect(loginPage.loginFormTitle).toBeVisible();
    await expect(loginPage.signupFormTitle).toBeVisible();
  });

  test('should login successfully with valid credentials @positive', async () => {
    await loginPage.login('apaaja@mail.com', 'test123');

    await expect(loginPage.loggedInAsUserText).toBeVisible();
  });

  test('should login and then logout successfully @positive', async () => {
    await loginPage.login('apaaja@mail.com', 'test123');
    await expect(loginPage.loggedInAsUserText).toBeVisible();

    await loginPage.nav.clickLogout();

    await expect(loginPage.loginFormTitle).toBeVisible();
  });

  // --- NEGATIVE TESTS ---

  test('should show error message for invalid login credentials @negative', async () => {
    await loginPage.login('invalid_email@teest.com', 'invalid_password');

    await expect(loginPage.loginErrorMsg).toBeVisible();
    await expect(loginPage.loginErrorMsg).toHaveText('Your email or password is incorrect!');
  });

  test('should show validation when login email is empty @negative', async () => {
    await loginPage.login('', 'password123');

    const tooltipText = await loginPage.getValidationMessage(loginPage.loginEmailInput);
    expect(tooltipText).toBe('Please fill out this field.');
  });

  test('should show validation when login password is empty @negative', async () => {
    await loginPage.login('testuser123_valid@test.com', '');

    const tooltipText = await loginPage.getValidationMessage(loginPage.loginPasswordInput);
    expect(tooltipText).toBe('Please fill out this field.');
  });

  test('should show error for unregistered email @negative', async () => {
    const unregisteredEmail = `unregistered_${Date.now()}@test.com`;
    await loginPage.login(unregisteredEmail, 'randompassword');

    await expect(loginPage.loginErrorMsg).toBeVisible();
    await expect(loginPage.loginErrorMsg).toHaveText('Your email or password is incorrect!');
  });

  // --- EDGE CASE TESTS ---

  test('should show error for SQL injection-like input @edge', async () => {
    await loginPage.login("' OR 1=1 --", 'password');
    const tooltipText = await loginPage.getValidationMessage(loginPage.loginEmailInput);
    expect(tooltipText).toContain("Please include an '@'");
  });

  test('should show error for email with leading/trailing spaces @edge', async () => {
    await loginPage.login('  testuser123_valid@test.com  ', 'password123');

    await expect(loginPage.loginErrorMsg).toBeVisible();
    await expect(loginPage.loginErrorMsg).toHaveText('Your email or password is incorrect!');
  });

  test('should show error for very long email input @edge', async () => {
    const longEmail = 'a'.repeat(300) + '@test.com';
    await loginPage.login(longEmail, 'password123');

    await expect(loginPage.loginErrorMsg).toBeVisible();
  });
});
