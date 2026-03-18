import { test, expect } from '@playwright/test';
import { NavigationComponent } from '../pages/NavigationComponent';

test.describe('Navigation Functionality', () => {
  let nav: NavigationComponent;

  test.beforeEach(async ({ page }) => {
    nav = new NavigationComponent(page);
    await page.goto('/');
  });

  // --- POSITIVE TESTS ---

  test('should navigate to Home page @positive', async ({ page }) => {
    await nav.clickProducts(); // Navigate away first
    await nav.clickHome();

    await expect(page).toHaveURL(/automationexercise\.com\/?$/);
  });

  test('should navigate to Products page @positive', async ({ page }) => {
    await nav.clickProducts();

    await expect(page).toHaveURL(/products/);
  });

  test('should navigate to Cart page @positive', async ({ page }) => {
    await nav.clickCart();

    await expect(page).toHaveURL(/view_cart/);
  });

  test('should navigate to Signup/Login page @positive', async ({ page }) => {
    await nav.clickSignupLogin();

    await expect(page).toHaveURL(/login/);
  });

  test('should navigate to Contact Us page @positive', async ({ page }) => {
    await nav.clickContactUs();

    await expect(page).toHaveURL(/contact_us/);
  });

  test('should navigate to Test Cases page @positive', async ({ page }) => {
    await nav.clickTestCases();

    await expect(page).toHaveURL(/test_cases/);
  });

  // --- EDGE CASE TESTS ---

  test('should display all navigation links on home page @edge', async () => {
    await expect(nav.homeLink).toBeVisible();
    await expect(nav.productsLink).toBeVisible();
    await expect(nav.cartLink).toBeVisible();
    await expect(nav.signupLoginLink).toBeVisible();
    await expect(nav.contactUsLink).toBeVisible();
    await expect(nav.testCasesLink).toBeVisible();
  });

  test('should not display logout link when not logged in @edge', async () => {
    await expect(nav.logoutLink).not.toBeVisible();
  });

  test('should not display delete account link when not logged in @edge', async () => {
    await expect(nav.deleteAccountLink).not.toBeVisible();
  });
});
