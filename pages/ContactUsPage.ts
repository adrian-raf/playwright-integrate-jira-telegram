import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Data structure for the Contact Us form fields. */
export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

/**
 * ContactUsPage handles interactions on the Contact Us page.
 * URL: /contact_us
 *
 * Supports filling the contact form, uploading files, and submitting.
 */
export class ContactUsPage extends BasePage {
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly subjectInput: Locator;
  readonly messageTextarea: Locator;
  readonly uploadFileInput: Locator;
  readonly submitButton: Locator;
  readonly successMessage: Locator;
  readonly homeButton: Locator;

  constructor(page: Page) {
    super(page);
    this.nameInput = page.locator('[data-qa="name"]');
    this.emailInput = page.locator('[data-qa="email"]');
    this.subjectInput = page.locator('[data-qa="subject"]');
    this.messageTextarea = page.locator('[data-qa="message"]');
    this.uploadFileInput = page.locator('input[name="upload_file"]');
    this.submitButton = page.locator('[data-qa="submit-button"]');
    this.successMessage = page.locator('.contact-form .alert-success');
    this.homeButton = page.getByRole('link', { name: ' Home' }).nth(1);
  }

  /** Navigates to the Contact Us page. */
  async goto() {
    await this.navigate('/contact_us');
  }

  /**
   * Fills all contact form fields with the provided data.
   * @param data - Contact form data object
   */
  async fillContactForm(data: ContactFormData) {
    await this.fillInput(this.nameInput, data.name);
    await this.fillInput(this.emailInput, data.email);
    await this.fillInput(this.subjectInput, data.subject);
    await this.fillInput(this.messageTextarea, data.message);
  }

  /** Clicks the Submit button on the contact form. */
  async submitForm() {
    await this.clickElement(this.submitButton);
  }

  /**
   * Uploads a file to the contact form.
   * @param filePath - Absolute path to the file to upload
   */
  async attachFile(filePath: string) {
    await this.uploadFile(this.uploadFileInput, filePath);
  }
}
