import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';
import { TEST_CONFIG } from '../config/test.config';
export class LoginPage extends BasePage {
  private readonly loginFormSelector: Locator;
  private readonly usernameLabelSelector: Locator;
  private readonly usernameInputSelector: Locator;
  private readonly passwordLabelSelector: Locator;
  private readonly passwordInputSelector: Locator;
  private readonly loginButtonSelector: Locator;
  private readonly hiddenInputSelector: Locator;
  private readonly errorMessageSelector: Locator;
  constructor(page: Page) {
    super(page);
    this.loginFormSelector = page.locator('#kc-form-login');
    this.usernameLabelSelector = page.locator('label[for="username"]');
    this.usernameInputSelector = page.locator('#username');
    this.passwordLabelSelector = page.locator('label[for="password"]');
    this.passwordInputSelector = page.locator('#password');
    this.loginButtonSelector = page.locator('#kc-login');
    this.hiddenInputSelector = page.locator('#id-hidden-input');
    this.errorMessageSelector = page.locator('.alert-error, .kc-feedback-text, .error');
  }
  async verifyPageLoaded(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
    const currentUrl = await this.getCurrentUrl();
    try {
      await this.waitForElement(this.loginFormSelector, TEST_CONFIG.TIMEOUTS.LONG);
    } catch (error) {
      const anyForm = this.page.locator('form');
      const formCount = await anyForm.count();
      const usernameFields = this.page.locator('input[name="username"], input[type="text"]');
      const usernameCount = await usernameFields.count();
      const passwordFields = this.page.locator('input[name="password"], input[type="password"]');
      const passwordCount = await passwordFields.count();
      const submitButtons = this.page.locator('button[type="submit"], input[type="submit"]');
      const buttonCount = await submitButtons.count();
      await this.page.screenshot({ path: 'debug-login-page.png', fullPage: true });
      throw new Error(`Formulario de login no encontrado. URL actual: ${currentUrl}. Formularios: ${formCount}, Username: ${usernameCount}, Password: ${passwordCount}, Submit: ${buttonCount}`);
    }
    await this.waitForElement(this.usernameInputSelector, TEST_CONFIG.TIMEOUTS.MEDIUM);
    await this.waitForElement(this.passwordInputSelector, TEST_CONFIG.TIMEOUTS.MEDIUM);
    await this.waitForElement(this.loginButtonSelector, TEST_CONFIG.TIMEOUTS.MEDIUM);
  }
  async goto(): Promise<void> {
    await super.goto(TEST_CONFIG.ROUTES.LOGIN);
    await this.verifyPageLoaded();
  }
  async verifyPageLoadedFlexible(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
    const currentUrl = await this.getCurrentUrl();
    const loginForm = this.page.locator('form').first();
    const usernameField = this.page.locator('input[name="username"], input[type="text"]').first();
    const passwordField = this.page.locator('input[name="password"], input[type="password"]').first();
    const submitButton = this.page.locator('button[type="submit"], input[type="submit"]').first();
    const formExists = await loginForm.count() > 0;
    const usernameExists = await usernameField.count() > 0;
    const passwordExists = await passwordField.count() > 0;
    const submitExists = await submitButton.count() > 0;
    if (!usernameExists || !passwordExists || !submitExists) {
      await this.diagnosePageElements();
      throw new Error('Elementos básicos de login no encontrados');
    }
    if (await loginForm.count() > 0) {
    }
  }
  async diagnosePageElements(): Promise<void> {
    const currentUrl = await this.getCurrentUrl();
    const pageTitle = await this.getTitle();
    const forms = this.page.locator('form');
    const formCount = await forms.count();
    for (let i = 0; i < formCount; i++) {
      const form = forms.nth(i);
      const formId = await form.getAttribute('id');
      const formClass = await form.getAttribute('class');
      const formAction = await form.getAttribute('action');
      const formMethod = await form.getAttribute('method');
    }
    const inputs = this.page.locator('input');
    const inputCount = await inputs.count();
    for (let i = 0; i < inputCount; i++) {
      const input = inputs.nth(i);
      const inputType = await input.getAttribute('type');
      const inputName = await input.getAttribute('name');
      const inputId = await input.getAttribute('id');
    }
    const buttons = this.page.locator('button');
    const buttonCount = await buttons.count();
    for (let i = 0; i < buttonCount; i++) {
      const button = buttons.nth(i);
      const buttonType = await button.getAttribute('type');
      const buttonText = await button.textContent();
      const buttonId = await button.getAttribute('id');
    }
    const specificIds = ['kc-form-login', 'username', 'password', 'kc-login', 'id-hidden-input'];
    for (const id of specificIds) {
      const element = this.page.locator(`#${id}`);
      const exists = await element.count() > 0;
    }
  }
  async verifyLoginForm(): Promise<void> {
    const formVisible = await this.isElementVisible(this.loginFormSelector);
    if (!formVisible) {
      throw new Error('Login form is not visible');
    }
    const formClass = await this.loginFormSelector.getAttribute('class');
    if (!formClass?.includes('ssu-form')) {
      throw new Error(`Expected form to have 'ssu-form' class, but got: ${formClass}`);
    }
  }
  async verifyLabels(): Promise<void> {
    const usernameLabel = await this.usernameLabelSelector.textContent();
    const passwordLabel = await this.passwordLabelSelector.textContent();
    if (!usernameLabel?.includes('Usuario o email')) {
      throw new Error(`Expected username label to contain 'Usuario o email', but got: ${usernameLabel}`);
    }
    if (!passwordLabel?.includes('Contraseña')) {
      throw new Error(`Expected password label to contain 'Contraseña', but got: ${passwordLabel}`);
    }
  }
  async fillUsername(username: string): Promise<void> {
    await this.usernameInputSelector.fill(username);
  }
  async fillPassword(password: string): Promise<void> {
    await this.passwordInputSelector.fill(password);
  }
  async getUsernameValue(): Promise<string> {
    return await this.usernameInputSelector.inputValue();
  }
  async isUsernameEmpty(): Promise<boolean> {
    const value = await this.getUsernameValue();
    return value === '';
  }
  async isPasswordEmpty(): Promise<boolean> {
    const value = await this.passwordInputSelector.inputValue();
    return value === '';
  }
  async clickLogin(): Promise<void> {
    await this.loginButtonSelector.click();
    await this.page.waitForLoadState('networkidle');
  }
  async verifyLoginButtonText(): Promise<void> {
    const buttonText = await this.loginButtonSelector.textContent();
    if (!buttonText?.includes('Iniciar sesión')) {
      throw new Error(`Expected button text to contain 'Iniciar sesión', but got: ${buttonText}`);
    }
  }
  async hasErrorMessage(): Promise<boolean> {
    return await this.isElementVisible(this.errorMessageSelector);
  }
  async getErrorMessage(): Promise<string | null> {
    if (await this.hasErrorMessage()) {
      return await this.errorMessageSelector.textContent();
    }
    return null;
  }
  async clearUsername(): Promise<void> {
    await this.usernameInputSelector.clear();
  }
  async clearPassword(): Promise<void> {
    await this.passwordInputSelector.clear();
  }
  async clearForm(): Promise<void> {
    await this.clearUsername();
    await this.clearPassword();
  }
  async verifyFormInitialState(): Promise<void> {
    const usernameEmpty = await this.isUsernameEmpty();
    const passwordEmpty = await this.isPasswordEmpty();
    if (!usernameEmpty) {
      throw new Error('Username field should be empty in initial state');
    }
    if (!passwordEmpty) {
      throw new Error('Password field should be empty in initial state');
    }
  }
  async performLogin(username: string = TEST_CONFIG.TEST_DATA.VALID_USER.username, 
                     password: string = TEST_CONFIG.TEST_DATA.VALID_USER.password): Promise<void> {
    await this.verifyPageLoaded();
    await this.fillUsername(username);
    await this.fillPassword(password);
    await this.clickLogin();
    await this.page.waitForTimeout(3000);
  }
  async performInvalidLogin(username: string = TEST_CONFIG.TEST_DATA.INVALID_USER.username,
                           password: string = TEST_CONFIG.TEST_DATA.INVALID_USER.password): Promise<void> {
    await this.verifyPageLoaded();
    await this.fillUsername(username);
    await this.fillPassword(password);
    await this.clickLogin();
    await this.page.waitForTimeout(2000);
  }
  async verifyFormElements(): Promise<void> {
    await this.verifyLoginForm();
    await this.verifyLabels();
    await this.verifyLoginButtonText();
  }
  async waitForLoginNavigation(timeout: number = TEST_CONFIG.TIMEOUTS.LONG): Promise<void> {
    await this.page.waitForURL('**', { timeout });
    await this.page.waitForLoadState('networkidle');
  }
  async isLoginSuccessful(): Promise<boolean> {
    const currentUrl = await this.getCurrentUrl();
    return !currentUrl.includes('/login') && !currentUrl.includes('authenticate');
  }
}
