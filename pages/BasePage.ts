import { Locator, Page } from '@playwright/test';

/**
 * BasePage provides reusable helper methods for all page objects.
 * Every page object should extend this class to inherit common actions
 * like clicking, typing, selecting, and hovering on elements.
 *
 * These methods include automatic "wait for visible" before interaction,
 * which makes tests more stable without needing manual waits.
 */
export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /** Navigates to the given path (relative to baseURL in playwright.config.ts). */
  async navigate(path: string) {
    await this.page.goto(path);
  }

  /** Waits for the element to be visible, then clicks it. */
  async clickElement(locator: Locator) {
    await locator.waitFor({ state: 'visible' });
    await locator.click();
  }

  /** Waits for the input to be visible, then fills it with the given text. */
  async fillInput(locator: Locator, text: string) {
    await locator.waitFor({ state: 'visible' });
    await locator.fill(text);
  }

  /** Clears the input field, then fills it with the given text. */
  async clearAndFill(locator: Locator, text: string) {
    await locator.waitFor({ state: 'visible' });
    await locator.clear();
    await locator.fill(text);
  }

  /** Waits for the checkbox to be visible, then checks it. */
  async checkElement(locator: Locator) {
    await locator.waitFor({ state: 'visible' });
    await locator.check();
  }

  /** Waits for the dropdown to be visible, then selects the given value. */
  async selectElement(locator: Locator, value: string) {
    await locator.waitFor({ state: 'visible' });
    await locator.selectOption(value);
  }

  /** Waits for the element to be visible, then returns its inner text. */
  async getText(locator: Locator): Promise<string> {
    await locator.waitFor({ state: 'visible' });
    return await locator.innerText();
  }

  /** Returns whether the element is currently visible on the page. */
  async isVisible(locator: Locator): Promise<boolean> {
    return await locator.isVisible();
  }

  /** Waits until the element becomes visible on the page. */
  async waitForElement(locator: Locator) {
    await locator.waitFor({ state: 'visible' });
  }

  /** Hovers over the element (useful for triggering overlays or tooltips). */
  async hoverElement(locator: Locator) {
    await locator.hover();
  }

  /** Scrolls the element into view before interacting. */
  async scrollToElement(locator: Locator) {
    await locator.scrollIntoViewIfNeeded();
  }

  /** Waits for the page URL to match the given pattern. */
  async waitForPageURL(urlPattern: RegExp) {
    await this.page.waitForURL(urlPattern);
  }

  /** Returns the page title. */
  async getPageTitle(): Promise<string> {
    return await this.page.title();
  }

  /**
   * Gets the browser's native validation message for an input element.
   * Useful for testing HTML5 form validation (e.g. "Please fill out this field.").
   */
  async getValidationMessage(locator: Locator): Promise<string> {
    return await locator.evaluate((el) => (el as HTMLInputElement).validationMessage);
  }

  /** Uploads a file to a file input element. */
  async uploadFile(locator: Locator, filePath: string) {
    await locator.setInputFiles(filePath);
  }
}
