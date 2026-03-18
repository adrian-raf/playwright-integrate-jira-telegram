import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * ProductsPage handles interactions on the Products listing page.
 * URL: /products
 *
 * Supports searching products, viewing product details, and verifying product list.
 */
export class ProductsPage extends BasePage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly productsList: Locator;
  readonly searchedProductsTitle: Locator;
  readonly allProductsTitle: Locator;

  // Product detail page locators
  readonly productDetailName: Locator;
  readonly productDetailCategory: Locator;
  readonly productDetailPrice: Locator;
  readonly productDetailAvailability: Locator;
  readonly productDetailCondition: Locator;
  readonly productDetailBrand: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.locator('#search_product');
    this.searchButton = page.locator('#submit_search');
    this.productsList = page.locator('.features_items .col-sm-4');
    this.searchedProductsTitle = page.locator('h2.title.text-center').filter({ hasText: 'Searched Products' });
    this.allProductsTitle = page.locator('h2.title.text-center').filter({ hasText: 'All Products' });

    // Product detail page
    this.productDetailName = page.locator('.product-information h2');
    this.productDetailCategory = page.locator('.product-information p').first();
    this.productDetailPrice = page.locator('.product-information span span');
    this.productDetailAvailability = page.locator('.product-information p:has-text("Availability")');
    this.productDetailCondition = page.locator('.product-information p:has-text("Condition")');
    this.productDetailBrand = page.locator('.product-information p:has-text("Brand")');
  }

  /** Navigates to the Products page. */
  async goto() {
    await this.navigate('/products');
  }

  /**
   * Searches for a product by name.
   * @param productName - The product name to search for
   */
  async searchProduct(productName: string) {
    await this.fillInput(this.searchInput, productName);
    await this.clickElement(this.searchButton);
  }

  /** Returns the count of product cards currently displayed. */
  async getProductCount(): Promise<number> {
    return await this.productsList.count();
  }

  /**
   * Clicks "View Product" on the product at the given index (0-based).
   * @param index - The index of the product to view
   */
  async viewProductDetail(index: number) {
    const viewProductLink = this.page.locator(`.features_items .choose a[href="/product_details/${index + 1}"]`);
    await this.clickElement(viewProductLink);
  }

  /** Returns the product detail name text. */
  async getProductName(): Promise<string> {
    return await this.getText(this.productDetailName);
  }
}
