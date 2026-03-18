import { test, expect } from '@playwright/test';
import { SignupPage, SignupFormData } from '../pages/SignupPage';
import { LoginPage } from '../pages/LoginPage';

test.describe('Signup Functionality', () => {
  let signupPage: SignupPage;
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    signupPage = new SignupPage(page);
    loginPage = new LoginPage(page);
    await signupPage.goto();
  });

  // --- POSITIVE TESTS ---

  test('should signup successfully with Mr title and all fields @positive', async ({ page }) => {
    const timestamp = Date.now();
    const uniqueEmail = `testuser${timestamp}@example.com`;

    await loginPage.signup('Bulbasaur', uniqueEmail);
    await expect(page).toHaveURL(/signup/);
    await expect(signupPage.signupNameInput).toHaveValue('Bulbasaur');
    await expect(signupPage.signupEmailInput).toHaveValue(uniqueEmail);

    const signupData: SignupFormData = {
      title: 'Mr',
      password: `password${timestamp}`,
      firstName: 'John',
      lastName: 'Doe',
      day: '15',
      month: 'December',
      year: '2001',
      newsletter: false,
      specialOffers: false,
      address: '123 Main St',
      country: 'United States',
      state: 'California',
      city: 'Los Angeles',
      zipCode: '90001',
      mobileNumber: '1234567890',
    };

    await signupPage.fillAccountInformation(signupData);
    await signupPage.fillAddressInformation(signupData);
    await signupPage.submitSignupForm();

    await expect(page).toHaveURL(/account_created/);
    await expect(page.getByText('Account Created!', { exact: true })).toBeVisible();

    await signupPage.continueButton.click();
    await expect(signupPage.nav.loggedInAsText).toBeVisible();

    // Cleanup: delete the created account
    await signupPage.nav.clickDeleteAccount();
    await expect(signupPage.accountDeletedMsg).toContainText('Account Deleted!');
  });

  test('should signup successfully with Mrs title, newsletter, and special offers @positive', async ({ page }) => {
    const timestamp = Date.now();
    const uniqueEmail = `mrsuser${timestamp}@example.com`;

    await loginPage.signup('Ivysaur', uniqueEmail);
    await expect(page).toHaveURL(/signup/);
    await expect(signupPage.enterAccountInfoTitle).toBeVisible();

    const signupData: SignupFormData = {
      title: 'Mrs',
      password: `password${timestamp}`,
      firstName: 'Jane',
      lastName: 'Smith',
      day: '1',
      month: 'January',
      year: '1990',
      newsletter: true,
      specialOffers: true,
      address: '456 Oak Ave',
      country: 'Canada',
      state: 'Ontario',
      city: 'Toronto',
      zipCode: 'M5V 3L9',
      mobileNumber: '9876543210',
    };

    await signupPage.fillAccountInformation(signupData);
    await signupPage.fillAddressInformation(signupData);
    await signupPage.submitSignupForm();

    await expect(page).toHaveURL(/account_created/);
    await expect(page.getByText('Account Created!', { exact: true })).toBeVisible();

    await signupPage.continueButton.click();
    await expect(signupPage.nav.loggedInAsText).toBeVisible();

    // Cleanup
    await signupPage.nav.clickDeleteAccount();
    await expect(signupPage.accountDeletedMsg).toContainText('Account Deleted!');
  });

  // --- NEGATIVE TESTS ---

  test('should show validation when signup name is empty @negative', async () => {
    await loginPage.signup('', 'test@gmail');

    const tooltipText = await loginPage.getValidationMessage(loginPage.signupNameInput);
    expect(tooltipText).toBe('Please fill out this field.');
  });

  test('should show validation when signup email is empty @negative', async () => {
    await loginPage.signup('test', '');

    const tooltipText = await loginPage.getValidationMessage(loginPage.signupEmailInput);
    expect(tooltipText).toBe('Please fill out this field.');
  });

  test('should show error when signing up with an existing email @negative', async () => {
    await loginPage.signup('Test User Playwright', 'test@gmail');

    await expect(loginPage.signupErrorMsg).toBeVisible();
    await expect(loginPage.signupErrorMsg).toHaveText('Email Address already exist!');
  });

  // --- EDGE CASE TESTS ---

  test('should signup with minimum required fields only (no optional) @edge', async ({ page }) => {
    const timestamp = Date.now();
    const uniqueEmail = `minuser${timestamp}@example.com`;

    await loginPage.signup('MinUser', uniqueEmail);
    await expect(page).toHaveURL(/signup/);

    // Fill only required fields, no title/date/newsletter/specialOffers
    const signupData: SignupFormData = {
      password: `pass${timestamp}`,
      firstName: 'Min',
      lastName: 'User',
      address: '789 Pine St',
      country: 'India',
      state: 'Maharashtra',
      city: 'Mumbai',
      zipCode: '400001',
      mobileNumber: '5551234567',
    };

    await signupPage.fillAccountInformation(signupData);
    await signupPage.fillAddressInformation(signupData);
    await signupPage.submitSignupForm();

    await expect(page).toHaveURL(/account_created/);
    await expect(page.getByText('Account Created!', { exact: true })).toBeVisible();

    await signupPage.continueButton.click();

    // Cleanup
    await signupPage.nav.clickDeleteAccount();
    await expect(signupPage.accountDeletedMsg).toContainText('Account Deleted!');
  });

  test('should verify name and email are pre-filled on signup form @edge', async ({ page }) => {
    const timestamp = Date.now();
    const testName = 'PreFillTest';
    const testEmail = `prefill${timestamp}@example.com`;

    await loginPage.signup(testName, testEmail);
    await expect(page).toHaveURL(/signup/);

    await expect(signupPage.signupNameInput).toHaveValue(testName);
    await expect(signupPage.signupEmailInput).toHaveValue(testEmail);
  });
});
