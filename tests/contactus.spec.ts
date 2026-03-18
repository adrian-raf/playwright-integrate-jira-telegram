import { test, expect } from '@playwright/test';
import { ContactUsPage, ContactFormData } from '../pages/ContactUsPage';
import * as path from 'path';
import * as fs from 'fs';

test.describe('Contact Us Functionality', () => {
  let contactUsPage: ContactUsPage;

  test.beforeEach(async ({ page }) => {
    contactUsPage = new ContactUsPage(page);
    await contactUsPage.goto();
  });

  // --- POSITIVE TESTS ---

  test('should submit contact form successfully with all fields and file upload @positive', async ({
    page,
  }) => {
    const contactData: ContactFormData = {
      name: 'John Doe',
      email: 'john.doe@test.com',
      subject: 'Test Subject',
      message: 'This is a test message for the contact form.',
    };

    // Create a temp file for upload
    const tempFilePath = path.join(__dirname, 'test-upload.txt');
    fs.writeFileSync(tempFilePath, 'Test file content for upload');

    await contactUsPage.fillContactForm(contactData);
    await contactUsPage.attachFile(tempFilePath);

    // Accept the browser confirm dialog before submitting
    page.once('dialog', (dialog) => dialog.accept());
    await contactUsPage.submitForm();

    await expect(contactUsPage.successMessage).toBeVisible();
    await expect(contactUsPage.successMessage).toContainText(
      'Success! Your details have been submitted successfully.',
    );

    // Cleanup temp file
    fs.unlinkSync(tempFilePath);
  });

  test('should submit contact form successfully without file attachment @positive', async ({
    page,
  }) => {
    const contactData: ContactFormData = {
      name: 'Jane Smith',
      email: 'jane.smith@test.com',
      subject: 'No Attachment Test',
      message: 'This message is sent without a file attachment.',
    };

    await contactUsPage.fillContactForm(contactData);

    page.once('dialog', (dialog) => dialog.accept());
    await contactUsPage.submitForm();

    await expect(contactUsPage.successMessage).toBeVisible();
    await expect(contactUsPage.successMessage).toContainText(
      'Success! Your details have been submitted successfully.',
    );
  });

  // --- NEGATIVE TESTS ---

  test('should show validation when submitting with empty email @negative', async ({ page }) => {
    const contactData: ContactFormData = {
      name: 'Test User',
      email: '',
      subject: 'Test',
      message: 'Test message',
    };

    await contactUsPage.fillContactForm(contactData);

    page.once('dialog', (dialog) => dialog.accept());
    await contactUsPage.submitForm();

    const tooltipText = await contactUsPage.getValidationMessage(contactUsPage.emailInput);
    expect(tooltipText).toBe('Please fill out this field.');
  });

  // --- EDGE CASE TESTS ---

  test('should show validation for invalid email format @edge', async ({ page }) => {
    const contactData: ContactFormData = {
      name: 'Test User',
      email: 'notanemail',
      subject: 'Test',
      message: 'Test message',
    };

    await contactUsPage.fillContactForm(contactData);

    page.once('dialog', (dialog) => dialog.accept());
    await contactUsPage.submitForm();

    const tooltipText = await contactUsPage.getValidationMessage(contactUsPage.emailInput);
    expect(tooltipText).toContain("Please include an '@' in the email address.");
  });

  test('should display Get In Touch heading on contact page @edge', async ({ page }) => {
    const heading = page.getByRole('heading', { name: 'Get In Touch' });

    await expect(heading).toBeVisible();
  });
});
