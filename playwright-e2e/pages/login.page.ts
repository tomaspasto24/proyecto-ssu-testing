import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';
import { TEST_CONFIG } from '../config/test.config';

/**
 * Login page object following Page Object Model pattern
 * Designed for Keycloak login form
 */
export class LoginPage extends BasePage {
  // Selectores de elementos en la página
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
    
    // Inicializar selectores basados en el formulario de Keycloak
    this.loginFormSelector = page.locator('#kc-form-login');
    this.usernameLabelSelector = page.locator('label[for="username"]');
    this.usernameInputSelector = page.locator('#username');
    this.passwordLabelSelector = page.locator('label[for="password"]');
    this.passwordInputSelector = page.locator('#password');
    this.loginButtonSelector = page.locator('#kc-login');
    this.hiddenInputSelector = page.locator('#id-hidden-input');
    this.errorMessageSelector = page.locator('.alert-error, .kc-feedback-text, .error');
  }

  /**
   * Verificar que la página de login se ha cargado correctamente
   */
  async verifyPageLoaded(): Promise<void> {
    // Esperar a que la página se cargue completamente
    await this.page.waitForLoadState('networkidle');
    
    // Verificar que estamos en la página correcta
    const currentUrl = await this.getCurrentUrl();
    
    // Buscar el formulario de login con timeout más largo
    try {
      await this.waitForElement(this.loginFormSelector, TEST_CONFIG.TIMEOUTS.LONG);
    } catch (error) {
      // Si no encontramos el formulario específico, buscar elementos alternativos
      
      // Buscar cualquier formulario de login
      const anyForm = this.page.locator('form');
      const formCount = await anyForm.count();
      
      // Buscar campos de username
      const usernameFields = this.page.locator('input[name="username"], input[type="text"]');
      const usernameCount = await usernameFields.count();
      
      // Buscar campos de password
      const passwordFields = this.page.locator('input[name="password"], input[type="password"]');
      const passwordCount = await passwordFields.count();
      
      // Buscar botones de submit
      const submitButtons = this.page.locator('button[type="submit"], input[type="submit"]');
      const buttonCount = await submitButtons.count();
      
      // Tomar screenshot para debugging
      await this.page.screenshot({ path: 'debug-login-page.png', fullPage: true });
      
      throw new Error(`Formulario de login no encontrado. URL actual: ${currentUrl}. Formularios: ${formCount}, Username: ${usernameCount}, Password: ${passwordCount}, Submit: ${buttonCount}`);
    }
    
    // Verificar los elementos básicos del formulario
    await this.waitForElement(this.usernameInputSelector, TEST_CONFIG.TIMEOUTS.MEDIUM);
    await this.waitForElement(this.passwordInputSelector, TEST_CONFIG.TIMEOUTS.MEDIUM);
    await this.waitForElement(this.loginButtonSelector, TEST_CONFIG.TIMEOUTS.MEDIUM);
  }

  /**
   * Navegar a la página de login
   */
  async goto(): Promise<void> {
    await super.goto(TEST_CONFIG.ROUTES.LOGIN);
    await this.verifyPageLoaded();
  }

  /**
   * Verificar que la página de login se ha cargado (versión flexible)
   */
  async verifyPageLoadedFlexible(): Promise<void> {
    // Esperar a que la página se cargue completamente
    await this.page.waitForLoadState('networkidle');
    
    const currentUrl = await this.getCurrentUrl();
    
    // Buscar cualquier formulario de login (no solo el específico de Keycloak)
    const loginForm = this.page.locator('form').first();
    const usernameField = this.page.locator('input[name="username"], input[type="text"]').first();
    const passwordField = this.page.locator('input[name="password"], input[type="password"]').first();
    const submitButton = this.page.locator('button[type="submit"], input[type="submit"]').first();
    
    // Verificar que al menos tenemos los elementos básicos
    const formExists = await loginForm.count() > 0;
    const usernameExists = await usernameField.count() > 0;
    const passwordExists = await passwordField.count() > 0;
    const submitExists = await submitButton.count() > 0;
    
    
    if (!usernameExists || !passwordExists || !submitExists) {
      // Si no encontramos los elementos básicos, ejecutar diagnóstico
      await this.diagnosePageElements();
      throw new Error('Elementos básicos de login no encontrados');
    }
    
    // Actualizar los selectores para usar los elementos encontrados
    if (await loginForm.count() > 0) {
    }
    
  }

  /**
   * Diagnosticar qué elementos están disponibles en la página
   */
  async diagnosePageElements(): Promise<void> {
    
    const currentUrl = await this.getCurrentUrl();
    const pageTitle = await this.getTitle();
    
    
    // Buscar todos los formularios
    const forms = this.page.locator('form');
    const formCount = await forms.count();
    
    for (let i = 0; i < formCount; i++) {
      const form = forms.nth(i);
      const formId = await form.getAttribute('id');
      const formClass = await form.getAttribute('class');
      const formAction = await form.getAttribute('action');
      const formMethod = await form.getAttribute('method');
    }
    
    // Buscar todos los inputs
    const inputs = this.page.locator('input');
    const inputCount = await inputs.count();
    
    for (let i = 0; i < inputCount; i++) {
      const input = inputs.nth(i);
      const inputType = await input.getAttribute('type');
      const inputName = await input.getAttribute('name');
      const inputId = await input.getAttribute('id');
    }
    
    // Buscar todos los botones
    const buttons = this.page.locator('button');
    const buttonCount = await buttons.count();
    
    for (let i = 0; i < buttonCount; i++) {
      const button = buttons.nth(i);
      const buttonType = await button.getAttribute('type');
      const buttonText = await button.textContent();
      const buttonId = await button.getAttribute('id');
    }
    
    // Buscar elementos con IDs específicos
    const specificIds = ['kc-form-login', 'username', 'password', 'kc-login', 'id-hidden-input'];
    
    for (const id of specificIds) {
      const element = this.page.locator(`#${id}`);
      const exists = await element.count() > 0;
    }
    
  }

  /**
   * Verificar que el formulario de login está presente
   */
  async verifyLoginForm(): Promise<void> {
    const formVisible = await this.isElementVisible(this.loginFormSelector);
    if (!formVisible) {
      throw new Error('Login form is not visible');
    }
    
    // Verificar que el formulario tiene la clase correcta
    const formClass = await this.loginFormSelector.getAttribute('class');
    if (!formClass?.includes('ssu-form')) {
      throw new Error(`Expected form to have 'ssu-form' class, but got: ${formClass}`);
    }
  }

  /**
   * Verificar que las etiquetas están correctas
   */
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

  /**
   * Llenar el campo de username
   */
  async fillUsername(username: string): Promise<void> {
    await this.usernameInputSelector.fill(username);
  }

  /**
   * Llenar el campo de password
   */
  async fillPassword(password: string): Promise<void> {
    await this.passwordInputSelector.fill(password);
  }

  /**
   * Obtener el valor del campo username
   */
  async getUsernameValue(): Promise<string> {
    return await this.usernameInputSelector.inputValue();
  }

  /**
   * Verificar si el campo username está vacío
   */
  async isUsernameEmpty(): Promise<boolean> {
    const value = await this.getUsernameValue();
    return value === '';
  }

  /**
   * Verificar si el campo password está vacío
   */
  async isPasswordEmpty(): Promise<boolean> {
    const value = await this.passwordInputSelector.inputValue();
    return value === '';
  }

  /**
   * Hacer clic en el botón de Login
   */
  async clickLogin(): Promise<void> {
    await this.loginButtonSelector.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Verificar que el botón de login tiene el texto correcto
   */
  async verifyLoginButtonText(): Promise<void> {
    const buttonText = await this.loginButtonSelector.textContent();
    if (!buttonText?.includes('Iniciar sesión')) {
      throw new Error(`Expected button text to contain 'Iniciar sesión', but got: ${buttonText}`);
    }
  }

  /**
   * Verificar si hay un mensaje de error visible
   */
  async hasErrorMessage(): Promise<boolean> {
    return await this.isElementVisible(this.errorMessageSelector);
  }

  /**
   * Obtener el mensaje de error si existe
   */
  async getErrorMessage(): Promise<string | null> {
    if (await this.hasErrorMessage()) {
      return await this.errorMessageSelector.textContent();
    }
    return null;
  }

  /**
   * Limpiar el campo username
   */
  async clearUsername(): Promise<void> {
    await this.usernameInputSelector.clear();
  }

  /**
   * Limpiar el campo password
   */
  async clearPassword(): Promise<void> {
    await this.passwordInputSelector.clear();
  }

  /**
   * Limpiar todos los campos del formulario
   */
  async clearForm(): Promise<void> {
    await this.clearUsername();
    await this.clearPassword();
  }

  /**
   * Verificar que el formulario está en estado inicial (campos vacíos)
   */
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

  /**
   * Realizar el proceso completo de login con credenciales
   */
  async performLogin(username: string = TEST_CONFIG.TEST_DATA.VALID_USER.username, 
                     password: string = TEST_CONFIG.TEST_DATA.VALID_USER.password): Promise<void> {
    await this.verifyPageLoaded();
    
    // Llenar los campos del formulario
    await this.fillUsername(username);
    await this.fillPassword(password);
    
    // Hacer clic en el botón de login
    await this.clickLogin();
    
    // Esperar a que se procese el login (puede redirigir o mostrar error)
    await this.page.waitForTimeout(3000);
  }

  /**
   * Realizar login con credenciales inválidas para probar manejo de errores
   */
  async performInvalidLogin(username: string = TEST_CONFIG.TEST_DATA.INVALID_USER.username,
                           password: string = TEST_CONFIG.TEST_DATA.INVALID_USER.password): Promise<void> {
    await this.verifyPageLoaded();
    
    await this.fillUsername(username);
    await this.fillPassword(password);
    await this.clickLogin();
    
    // Esperar a que aparezca el mensaje de error
    await this.page.waitForTimeout(2000);
  }

  /**
   * Verificar que todos los elementos del formulario están presentes y correctos
   */
  async verifyFormElements(): Promise<void> {
    await this.verifyLoginForm();
    await this.verifyLabels();
    await this.verifyLoginButtonText();
  }

  /**
   * Esperar a que se complete la navegación después del login
   */
  async waitForLoginNavigation(timeout: number = TEST_CONFIG.TIMEOUTS.LONG): Promise<void> {
    // Esperar a que la URL cambie o se redirija
    await this.page.waitForURL('**', { timeout });
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Verificar si el login fue exitoso basándose en la URL actual
   */
  async isLoginSuccessful(): Promise<boolean> {
    const currentUrl = await this.getCurrentUrl();
    // Si no estamos en la página de login, asumimos que el login fue exitoso
    return !currentUrl.includes('/login') && !currentUrl.includes('authenticate');
  }

}
