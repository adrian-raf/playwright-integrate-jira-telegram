import { BasePage } from './BasePage';
import { Locator, Page } from '@playwright/test';
import { NavigationComponent } from './NavigationComponent';

/**
 * HomePage handles interactions on the main landing page.
 * URL: /
 *
 * Supports two product selection areas:
 * - Featured Items (with hover overlay)
 * - Recommended Items (carousel at the bottom)
 * - Footer subscription
 */
export class HomePage extends BasePage {
  readonly nav: NavigationComponent;

  // Feature items
  readonly viewProdButton: Locator;
  readonly productName: Locator;
  readonly messageSuccessAddToCart: Locator;
  readonly continueShoppingButton: Locator;

  // Footer subscription
  readonly subscriptionEmailInput: Locator;
  readonly subscriptionButton: Locator;
  readonly subscriptionSuccessMsg: Locator;
  readonly subscriptionHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.nav = new NavigationComponent(page);

    this.viewProdButton = page.locator('.choose');
    this.productName = page.locator('(//div[@class="single-products"]/div/p)[1]');
    this.messageSuccessAddToCart = page.getByRole('heading', { name: 'Added!' });
    this.continueShoppingButton = page.getByRole('button', { name: 'Continue Shopping' });

    // Footer subscription
    this.subscriptionEmailInput = page.locator('#susbscribe_email');
    this.subscriptionButton = page.locator('#subscribe');
    this.subscriptionSuccessMsg = page.locator('.alert-success.alert');
    this.subscriptionHeading = page.getByText('Subscription');
  }

  /** Navigates to the home page. */
  async goto() {
    await this.navigate('/');
  }

  /**
   * Hovers over a Featured Item product card and clicks "Add to cart" on the overlay.
   * @param product - The product name to search for (e.g. "Blue Top")
   */
  async selectFeatureItemProduct(product: string) {
    const productCard = this.page
      .locator('.single-products')
      .filter({ hasText: `${product}` })
      .first();
    await this.hoverElement(productCard);
    await this.clickElement(productCard.locator('.product-overlay .add-to-cart'));
  }

  /**
   * Clicks "Add to cart" on a Recommended Item product.
   * @param product - The product name to search for (e.g. "Men Tshirt")
   */
  async selectRecommendedItemProduct(product: string) {
    await this.page
      .locator('.recommended_items')
      .locator('.single-products')
      .filter({ hasText: `${product}` })
      .getByText('Add to cart')
      .click();
  }

  /**
   * Subscribes with the given email using the footer subscription form.
   * @param email - The email to subscribe with
   */
  async subscribeWithEmail(email: string) {
    await this.scrollToElement(this.subscriptionEmailInput);
    await this.fillInput(this.subscriptionEmailInput, email);
    await this.clickElement(this.subscriptionButton);
  }
}
