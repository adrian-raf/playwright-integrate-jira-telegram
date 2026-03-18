import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { NavigationComponent } from './NavigationComponent';

/** Data structure for the full signup form fields. */
export interface SignupFormData {
  title?: 'Mr' | 'Mrs';
  name?: string;
  password: string;
  day?: string;
  month?: string;
  year?: string;
  newsletter?: boolean;
  specialOffers?: boolean;
  firstName: string;
  lastName: string;
  address: string;
  country: string;
  state: string;
  city: string;
  zipCode: string;
  mobileNumber: string;
}

/**
 * SignupPage handles the full account registration form.
 * URL: /signup (redirected from /login after entering name + email)
 *
 * The form has two sections:
 * 1. Account Information (gender, password, date of birth, newsletter)
 * 2. Address Information (name, address, country, phone)
 */
export class SignupPage extends BasePage {
  readonly nav: NavigationComponent;

  readonly signupNameInput: Locator;
  readonly signupEmailInput: Locator;
  readonly passwordInput: Locator;
  readonly signupButton: Locator;
  readonly signupErrorMsg: Locator;
  readonly genderMan: Locator;
  readonly genderWoman: Locator;
  readonly dayDropdown: Locator;
  readonly monthDropdown: Locator;
  readonly yearDropdown: Locator;
  readonly newsletterCheckbox: Locator;
  readonly specialOffersCheckbox: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly addressInput: Locator;
  readonly countryDropdown: Locator;
  readonly stateInput: Locator;
  readonly cityInput: Locator;
  readonly zipCodeInput: Locator;
  readonly mobileNumberInput: Locator;
  readonly createAccountButton: Locator;
  readonly accountCreatedMsg: Locator;
  readonly accountDeletedMsg: Locator;
  readonly continueButton: Locator;
  readonly enterAccountInfoTitle: Locator;

  constructor(page: Page) {
    super(page);
    this.nav = new NavigationComponent(page);

    this.signupNameInput = page.locator('[data-qa="name"]');
    this.signupEmailInput = page.locator('[data-qa="email"]');
    this.passwordInput = page.locator('[data-qa="password"]');
    this.signupButton = page.locator('[data-qa="signup-button"]');
    this.signupErrorMsg = page.locator('form[action="/signup"] p');
    this.genderMan = page.locator('#uniform-id_gender1');
    this.genderWoman = page.locator('#uniform-id_gender2');
    this.dayDropdown = page.locator('[data-qa="days"]');
    this.monthDropdown = page.locator('[data-qa="months"]');
    this.yearDropdown = page.locator('[data-qa="years"]');
    this.newsletterCheckbox = page.locator('#newsletter');
    this.specialOffersCheckbox = page.locator('#optin');
    this.firstNameInput = page.locator('[data-qa="first_name"]');
    this.lastNameInput = page.locator('[data-qa="last_name"]');
    this.addressInput = page.locator('[data-qa="address"]');
    this.countryDropdown = page.locator('[data-qa="country"]');
    this.stateInput = page.locator('[data-qa="state"]');
    this.cityInput = page.locator('[data-qa="city"]');
    this.zipCodeInput = page.locator('[data-qa="zipcode"]');
    this.mobileNumberInput = page.locator('[data-qa="mobile_number"]');
    this.createAccountButton = page.locator('[data-qa="create-account"]');
    this.accountCreatedMsg = page.locator('h2.title.text-center');
    this.accountDeletedMsg = page.locator('h2.title.text-center');
    this.continueButton = page.locator('[data-qa="continue-button"]');
    this.enterAccountInfoTitle = page.getByText('Enter Account Information');
  }

  // --- ACTION METHODS ---

  /**
   * Fills the "Account Information" section of the signup form.
   * Optional fields (title, date of birth, newsletter) are only filled when provided.
   */
  async fillAccountInformation(data: SignupFormData) {
    if (data.title === 'Mr') {
      await this.clickElement(this.genderMan);
    } else if (data.title === 'Mrs') {
      await this.clickElement(this.genderWoman);
    }

    await this.fillInput(this.passwordInput, data.password);

    if (data.day) await this.selectElement(this.dayDropdown, data.day);
    if (data.month) await this.selectElement(this.monthDropdown, data.month);
    if (data.year) await this.selectElement(this.yearDropdown, data.year);
    if (data.newsletter) await this.checkElement(this.newsletterCheckbox);
    if (data.specialOffers) await this.checkElement(this.specialOffersCheckbox);
  }

  /** Fills the "Address Information" section of the signup form. */
  async fillAddressInformation(data: SignupFormData) {
    await this.fillInput(this.firstNameInput, data.firstName);
    await this.fillInput(this.lastNameInput, data.lastName);
    await this.fillInput(this.addressInput, data.address);
    await this.selectElement(this.countryDropdown, data.country);
    await this.fillInput(this.stateInput, data.state);
    await this.fillInput(this.cityInput, data.city);
    await this.fillInput(this.zipCodeInput, data.zipCode);
    await this.fillInput(this.mobileNumberInput, data.mobileNumber);
  }

  /** Clicks the "Create Account" button to submit the signup form. */
  async submitSignupForm() {
    await this.clickElement(this.createAccountButton);
  }

  /** Navigates to the /login page (signup form entry is on this page). */
  async goto() {
    await this.navigate('/login');
  }
}
