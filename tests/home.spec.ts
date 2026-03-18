import { expect, test } from '@playwright/test';
import { HomePage } from '../pages/HomePage';

test.describe('Automation Exercise - Home Page', () => {
  let homePage: HomePage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    await homePage.goto();
  });

  // --- POSITIVE TESTS ---

  test('should add recommended item product to cart @positive', async () => {
    await homePage.selectRecommendedItemProduct('Men Tshirt');

    await expect(homePage.messageSuccessAddToCart).toBeVisible();
  });

  test('should add feature item product to cart via hover overlay @positive', async () => {
    await homePage.selectFeatureItemProduct('Blue Top');

    await expect(homePage.messageSuccessAddToCart).toBeVisible();
  });

  test('should subscribe with valid email in footer @positive', async () => {
    const email = `subscribe${Date.now()}@test.com`;
    await homePage.subscribeWithEmail(email);

    await expect(homePage.subscriptionSuccessMsg).toBeVisible();
    await expect(homePage.subscriptionSuccessMsg).toContainText(
      'You have been successfully subscribed!',
    );
  });

  // --- NEGATIVE TESTS ---

  test('should show validation when subscribing with empty email @negative', async () => {
    await homePage.subscribeWithEmail('');

    const tooltipText = await homePage.getValidationMessage(homePage.subscriptionEmailInput);
    expect(tooltipText).toBe('Please fill out this field.');
  });

  // --- EDGE CASE TESTS ---

  test('should show validation when subscribing with invalid email format @edge', async () => {
    await homePage.subscribeWithEmail('invalidemail');

    const tooltipText = await homePage.getValidationMessage(homePage.subscriptionEmailInput);
    expect(tooltipText).toContain("Please include an '@' in the email address.");
  });

  test('should display subscription heading in footer @edge', async () => {
    await homePage.scrollToElement(homePage.subscriptionHeading);

    await expect(homePage.subscriptionHeading).toBeVisible();
  });

  test('should navigate to Products page from nav bar @edge', async ({ page }) => {
    await homePage.nav.clickProducts();
    await expect(page).toHaveURL(/products/);
  });

  test('should navigate to Contact Us page from nav bar @edge', async ({ page }) => {
    await homePage.nav.clickContactUs();

    await expect(page).toHaveURL(/contact_us/);
  });
});
