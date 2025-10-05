// import { Page, Locator } from '@playwright/test';
// import { BasePage } from './base.page';
// import { TEST_CONFIG } from '../config/test.config';

// /**
//  * Login page object following Page Object Model pattern
//  */
// export class LoginPage extends BasePage {
//   // Selectores de elementos en la página
//   private readonly titleSelector: Locator;
//   private readonly authenticatedStatusSelector: Locator;
//   private readonly usernameSelector: Locator;
//   private readonly rolesSelector: Locator;
//   private readonly tokenExpiresSelector: Locator;
//   private readonly loginButtonSelector: Locator;
//   private readonly logoutButtonSelector: Locator;
//   private readonly accountButtonSelector: Locator;
//   private readonly refreshButtonSelector: Locator;
//   private readonly callApiButtonSelector: Locator;
//   private readonly apiResultSelector: Locator;

//   constructor(page: Page) {
//     super(page);
    
//     // Inicializar selectores
//     this.titleSelector = page.locator('h1');
//     this.authenticatedStatusSelector = page.locator('p').filter({ hasText: 'Authenticated:' });
//     // this.usernameSelector = page.locator('p').filter({ hasText: 'User:' });
//     this.rolesSelector = page.locator('p').filter({ hasText: 'Realm roles:' });
//     this.tokenExpiresSelector = page.locator('p').filter({ hasText: 'Token expires in' });
//     this.loginButtonSelector = page.locator('button', { hasText: 'Login' });
//     this.usernameSelector = page.locator('#username');
//     this.logoutButtonSelector = page.locator('button', { hasText: 'Logout' });
//     this.accountButtonSelector = page.locator('button', { hasText: 'Account' });
//     this.refreshButtonSelector = page.locator('button', { hasText: 'Refresh token' });
//     this.callApiButtonSelector = page.locator('button', { hasText: 'Call /api/me' });
//     this.apiResultSelector = page.locator('pre');
//   }

//   /**
//    * Verificar que la página de login se ha cargado correctamente
//    */
//   async verifyPageLoaded(): Promise<void> {
//     await this.waitForElement(this.titleSelector);
//     await this.waitForElement(this.loginButtonSelector);
//   }

//   /**
//    * Navegar a la página de login
//    */
//   async goto(): Promise<void> {
//     await super.goto(TEST_CONFIG.ROUTES.LOGIN);
//     await this.verifyPageLoaded();
//   }

//   /**
//    * Verificar que el título de la página es correcto
//    */
//   async verifyPageTitle(): Promise<void> {
//     const title = await this.titleSelector.textContent();
//     if (!title?.includes('Login test')) {
//       throw new Error(`Expected page title to contain 'Login test', but got: ${title}`);
//     }
//   }

//   /**
//    * Hacer clic en el botón de Login
//    */
//   async clickLogin(): Promise<void> {
//     await this.loginButtonSelector.click();
//     await this.page.waitForLoadState('networkidle');
//   }

//   /**
//    * Hacer clic en el botón de Logout
//    */
//   async clickLogout(): Promise<void> {
//     await this.logoutButtonSelector.click();
//     await this.page.waitForLoadState('networkidle');
//   }

//   /**
//    * Hacer clic en el botón de Account
//    */
//   async clickAccount(): Promise<void> {
//     await this.accountButtonSelector.click();
//   }

//   /**
//    * Hacer clic en el botón de Refresh token
//    */
//   async clickRefreshToken(): Promise<void> {
//     await this.refreshButtonSelector.click();
//     await this.page.waitForLoadState('networkidle');
//   }

//   /**
//    * Hacer clic en el botón de Call API
//    */
//   async clickCallApi(): Promise<void> {
//     await this.callApiButtonSelector.click();
//     await this.page.waitForLoadState('networkidle');
//   }

//   /**
//    * Verificar si el usuario está autenticado
//    */
//   async isAuthenticated(): Promise<boolean> {
//     const authText = await this.authenticatedStatusSelector.textContent();
//     return authText?.includes('true') || false;
//   }

//   /**
//    * Obtener el nombre de usuario actual
//    */
//   async getUsername(): Promise<string | null> {
//     const userText = await this.usernameSelector.textContent();
//     if (userText) {
//       const match = userText.match(/User:\s*(.+)/);
//       return match ? match[1] : null;
//     }
//     return null;
//   }

//   /**
//    * Obtener los roles del usuario
//    */
//   async getRoles(): Promise<string[]> {
//     const rolesText = await this.rolesSelector.textContent();
//     if (rolesText) {
//       const match = rolesText.match(/Realm roles:\s*(.+)/);
//       if (match && match[1] !== '—') {
//         return match[1].split(',').map(role => role.trim());
//       }
//     }
//     return [];
//   }

//   /**
//    * Obtener el tiempo de expiración del token
//    */
//   async getTokenExpiresIn(): Promise<string | null> {
//     const tokenText = await this.tokenExpiresSelector.textContent();
//     if (tokenText) {
//       const match = tokenText.match(/Token expires in \(s\):\s*(.+)/);
//       return match ? match[1] : null;
//     }
//     return null;
//   }

//   /**
//    * Obtener el resultado de la llamada a la API
//    */
//   async getApiResult(): Promise<string | null> {
//     return await this.apiResultSelector.textContent();
//   }

//   /**
//    * Realizar el proceso completo de login
//    */
//   async performLogin(): Promise<void> {
//     await this.verifyPageLoaded();
//     await this.clickLogin();
    
//     // Esperar a que se complete la autenticación
//     await this.page.waitForTimeout(2000);
    
//     // Verificar que el login fue exitoso
//     const isAuth = await this.isAuthenticated();
//     if (!isAuth) {
//       throw new Error('Login failed - user is not authenticated');
//     }
//   }

//   /**
//    * Realizar el proceso completo de logout
//    */
//   async performLogout(): Promise<void> {
//     await this.clickLogout();
//     await this.page.waitForTimeout(2000);
    
//     // Verificar que el logout fue exitoso
//     const isAuth = await this.isAuthenticated();
//     if (isAuth) {
//       throw new Error('Logout failed - user is still authenticated');
//     }
//   }

//   /**
//    * Esperar a que el usuario esté autenticado
//    */
//   async waitForAuthentication(timeout: number = TEST_CONFIG.TIMEOUTS.LONG): Promise<void> {
//     await this.page.waitForFunction(() => {
//       const authElement = document.querySelector('p:has-text("Authenticated:")');
//       return authElement?.textContent?.includes('true');
//     }, { timeout });
//   }

//   /**
//    * Esperar a que el usuario NO esté autenticado
//    */
//   async waitForUnauthentication(timeout: number = TEST_CONFIG.TIMEOUTS.LONG): Promise<void> {
//     await this.page.waitForFunction(() => {
//       const authElement = document.querySelector('p:has-text("Authenticated:")');
//       return authElement?.textContent?.includes('false');
//     }, { timeout });
//   }
// }
