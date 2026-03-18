import { test, expect } from '@playwright/test';
import { ProductsPage } from '../pages/ProductsPage';

test.describe('Products Functionality', () => {
  let productsPage: ProductsPage;

  test.beforeEach(async ({ page }) => {
    productsPage = new ProductsPage(page);
    await productsPage.goto();
  });

  // --- POSITIVE TESTS ---

  test('should display all products page with product list @positive', async () => {
    await expect(productsPage.allProductsTitle).toBeVisible();

    const productCount = await productsPage.getProductCount();
    expect(productCount).toBeGreaterThan(0);
  });

  test('should search for an existing product and display results @positive', async () => {
    await productsPage.searchProduct('Top');

    await expect(productsPage.searchedProductsTitle).toBeVisible();

    const productCount = await productsPage.getProductCount();
    expect(productCount).toBeGreaterThan(0);
  });

  test('should view product detail and display product information @positive', async ({ page }) => {
    await productsPage.viewProductDetail(0);

    await expect(page).toHaveURL(/product_details/);
    await expect(productsPage.productDetailName).toBeVisible();
    await expect(productsPage.productDetailPrice).toBeVisible();
    await expect(productsPage.productDetailAvailability).toBeVisible();
    await expect(productsPage.productDetailCondition).toBeVisible();
    await expect(productsPage.productDetailBrand).toBeVisible();
  });

  // --- NEGATIVE TESTS ---

  test('should show no results for non-existent product search @negative', async () => {
    await productsPage.searchProduct('NonExistentProduct123XYZ');

    await expect(productsPage.searchedProductsTitle).toBeVisible();

    const productCount = await productsPage.getProductCount();
    expect(productCount).toBe(0);
  });

  // --- EDGE CASE TESTS ---

  test('should handle search with empty query @edge', async () => {
    await productsPage.searchProduct('');
    const productCount = await productsPage.getProductCount();
    expect(productCount).toBeGreaterThan(0);
  });

  test('should handle search with special characters @edge', async () => {
    await productsPage.searchProduct('!@#$%^&*()');

    await expect(productsPage.searchedProductsTitle).toBeVisible();

    const productCount = await productsPage.getProductCount();
    expect(productCount).toBe(0);
  });

  test('should display product name in detail page @edge', async () => {
    await productsPage.viewProductDetail(0);

    const productName = await productsPage.getProductName();
    expect(productName).toBeTruthy();
    expect(productName.length).toBeGreaterThan(0);
  });
});
