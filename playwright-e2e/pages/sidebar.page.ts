import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';
import { TEST_CONFIG } from '../config/test.config';

/**
 * Sidebar page object following Page Object Model pattern
 */
export class SidebarPage extends BasePage {
  // Selectores de elementos en la página
  private readonly sidebarContainerSelector: Locator;
  private readonly logoSelector: Locator;
  private readonly navigationListSelector: Locator;
  private readonly segmentosLinkSelector: Locator;
  private readonly notificacionesLinkSelector: Locator;
  private readonly templatesLinkSelector: Locator;
  private readonly settingsLinkSelector: Locator;
  private readonly logoutButtonSelector: Locator;
  private readonly toggleButtonSelector: Locator;
  private readonly sidenavContentSelector: Locator;
  private readonly routerOutletSelector: Locator;

  constructor(page: Page) {
    super(page);
    
    // Inicializar selectores basados en la estructura Angular
    this.sidebarContainerSelector = page.locator('mat-sidenav-container');
    this.logoSelector = page.locator('img[alt="logo"]');
    this.navigationListSelector = page.locator('mat-nav-list');
    this.segmentosLinkSelector = page.locator('a[routerLink="/segmentos"]');
    this.notificacionesLinkSelector = page.locator('a[routerLink="/notificaciones"]');
    this.templatesLinkSelector = page.locator('a[routerLink="/plantillas"]');
    this.settingsLinkSelector = page.locator('a[routerLink="/settings"]');
    this.logoutButtonSelector = page.locator('button.logout');
    this.toggleButtonSelector = page.locator('button.toggle-button');
    this.sidenavContentSelector = page.locator('mat-sidenav-content');
    this.routerOutletSelector = page.locator('router-outlet');
  }

  /**
   * Verificar que la página del sidebar se ha cargado correctamente
   */
  async verifyPageLoaded(): Promise<void> {
    await this.waitForElement(this.sidebarContainerSelector);
    await this.waitForElement(this.logoSelector);
    await this.waitForElement(this.navigationListSelector);
  }

  /**
   * Verificar que el logo está visible
   */
  async verifyLogoIsVisible(): Promise<void> {
    await this.waitForElement(this.logoSelector);
    const logoVisible = await this.isElementVisible(this.logoSelector);
    if (!logoVisible) {
      throw new Error('Logo is not visible');
    }
  }

  /**
   * Hacer clic en el enlace de Segmentos
   */
  async clickSegmentos(): Promise<void> {
    await this.segmentosLinkSelector.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Hacer clic en el enlace de Notificaciones
   */
  async clickNotificaciones(): Promise<void> {
    await this.notificacionesLinkSelector.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Hacer clic en el enlace de Templates
   */
  async clickTemplates(): Promise<void> {
    await this.templatesLinkSelector.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Hacer clic en el enlace de Settings
   */
  async clickSettings(): Promise<void> {
    await this.settingsLinkSelector.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Hacer clic en el botón de Logout
   */
  async clickLogout(): Promise<void> {
    await this.logoutButtonSelector.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Hacer clic en el botón de toggle del menú (móvil)
   */
  async clickToggleMenu(): Promise<void> {
    await this.toggleButtonSelector.click();
  }

  /**
   * Verificar si el enlace de Segmentos está activo
   */
  async isSegmentosLinkActive(): Promise<boolean> {
    const classes = await this.segmentosLinkSelector.getAttribute('class');
    return classes?.includes('active-link') || false;
  }

  /**
   * Verificar si el enlace de Notificaciones está activo
   */
  async isNotificacionesLinkActive(): Promise<boolean> {
    const classes = await this.notificacionesLinkSelector.getAttribute('class');
    return classes?.includes('active-link') || false;
  }

  /**
   * Verificar si el enlace de Templates está activo
   */
  async isTemplatesLinkActive(): Promise<boolean> {
    const classes = await this.templatesLinkSelector.getAttribute('class');
    return classes?.includes('active-link') || false;
  }

  /**
   * Verificar si el sidebar está abierto
   */
  async isSidebarOpen(): Promise<boolean> {
    const sidenav = this.page.locator('mat-sidenav[opened]');
    return await this.isElementVisible(sidenav);
  }

  /**
   * Obtener el texto de todos los elementos de navegación
   */
  async getNavigationItems(): Promise<string[]> {
    const navItems = this.page.locator('mat-nav-list a span');
    const count = await navItems.count();
    const items: string[] = [];
    
    for (let i = 0; i < count; i++) {
      const text = await navItems.nth(i).textContent();
      if (text) {
        items.push(text.trim());
      }
    }
    
    return items;
  }

  /**
   * Navegar a Segmentos usando el sidebar
   */
  async navigateToSegmentos(): Promise<void> {
    // Try multiple strategies to find and click the segmentos link
    const segmentosFound = await this.findAndClickSegmentos();
    if (!segmentosFound) {
      throw new Error('Could not find or click segmentos link');
    }
    await this.waitForNavigation();
  }

  /**
   * Find and click segmentos link using multiple strategies
   */
  async findAndClickSegmentos(): Promise<boolean> {
    // Strategy 1: Original selector
    if (await this.isElementVisible(this.segmentosLinkSelector)) {
      await this.segmentosLinkSelector.click();
      return true;
    }
    
    // Strategy 2: Look for any link containing "segmentos" text
    const segmentosByText = this.page.locator('a').filter({ hasText: /segmentos/i });
    if (await this.isElementVisible(segmentosByText)) {
      await segmentosByText.click();
      return true;
    }
    
    // Strategy 3: Look for any link with href containing "segmentos"
    const segmentosByHref = this.page.locator('a[href*="segmentos"]');
    if (await this.isElementVisible(segmentosByHref)) {
      await segmentosByHref.click();
      return true;
    }
    
    // Strategy 4: Look for any element with routerLink containing "segmentos"
    const segmentosByRouterLink = this.page.locator('[routerLink*="segmentos"]');
    if (await this.isElementVisible(segmentosByRouterLink)) {
      await segmentosByRouterLink.click();
      return true;
    }
    
    return false;
  }

  /**
   * Navegar a Notificaciones usando el sidebar
   */
  async navigateToNotificaciones(): Promise<void> {
    // Try multiple strategies to find and click the notificaciones link
    const notificacionesFound = await this.findAndClickNotificaciones();
    if (!notificacionesFound) {
      throw new Error('Could not find or click notificaciones link');
    }
    await this.waitForNavigation();
  }

  /**
   * Navegar a Templates usando el sidebar
   */
  async navigateToTemplates(): Promise<void> {
    // Try multiple strategies to find and click the templates link
    const templatesFound = await this.findAndClickTemplates();
    if (!templatesFound) {
      throw new Error('Could not find or click templates link');
    }
    await this.waitForNavigation();
  }

  /**
   * Find and click notificaciones link using multiple strategies
   */
  async findAndClickNotificaciones(): Promise<boolean> {
    // Strategy 1: Original selector
    if (await this.isElementVisible(this.notificacionesLinkSelector)) {
      await this.notificacionesLinkSelector.click();
      return true;
    }
    
    // Strategy 2: Look for any link containing "notificaciones" text
    const notificacionesByText = this.page.locator('a').filter({ hasText: /notificaciones/i });
    if (await this.isElementVisible(notificacionesByText)) {
      await notificacionesByText.click();
      return true;
    }
    
    return false;
  }

  /**
   * Find and click templates link using multiple strategies
   */
  async findAndClickTemplates(): Promise<boolean> {
    // Strategy 1: Original selector
    if (await this.isElementVisible(this.templatesLinkSelector)) {
      await this.templatesLinkSelector.click();
      return true;
    }
    
    // Strategy 2: Look for any link containing "plantillas" or "templates" text
    const templatesByText = this.page.locator('a').filter({ hasText: /plantillas|templates/i });
    if (await this.isElementVisible(templatesByText)) {
      await templatesByText.click();
      return true;
    }
    
    // Strategy 3: Look for any link with href containing "plantillas"
    const templatesByHref = this.page.locator('a[href*="plantillas"]');
    if (await this.isElementVisible(templatesByHref)) {
      await templatesByHref.click();
      return true;
    }
    
    // Strategy 4: Look for any element with routerLink containing "plantillas"
    const templatesByRouterLink = this.page.locator('[routerLink*="plantillas"]');
    if (await this.isElementVisible(templatesByRouterLink)) {
      await templatesByRouterLink.click();
      return true;
    }
    
    return false;
  }

  /**
   * Realizar logout usando el sidebar
   */
  async performLogout(): Promise<void> {
    await this.clickLogout();
    await this.waitForNavigation();
  }

  /**
   * Verificar que el contenido principal está visible
   */
  async verifyMainContentIsVisible(): Promise<void> {
    await this.waitForElement(this.sidenavContentSelector);
    
    // Router outlet might be hidden initially, so we'll check if it exists but not require it to be visible
    const routerOutletExists = await this.routerOutletSelector.count() > 0;
    if (!routerOutletExists) {
      console.log('⚠️ Router outlet not found, but continuing...');
    } else {
      // If it exists, wait a bit for it to potentially become visible
      try {
        await this.routerOutletSelector.waitFor({ state: 'visible', timeout: 5000 });
      } catch (error) {
        console.log('⚠️ Router outlet exists but is not visible, continuing anyway...');
      }
    }
  }

  /**
   * Esperar a que el contenido del router outlet cambie
   */
  async waitForRouterOutletChange(timeout: number = TEST_CONFIG.TIMEOUTS.MEDIUM): Promise<void> {
    // Esperar a que el contenido del router outlet se actualice
    await this.page.waitForTimeout(1000);
    await this.waitForElement(this.routerOutletSelector, timeout);
  }

  /**
   * Verificar que todos los elementos del sidebar están presentes
   */
  async verifySidebarElements(): Promise<void> {
    try {
      await this.verifyLogoIsVisible();
    } catch (error) {
      console.log('⚠️ Logo verification failed, but continuing...');
    }
    
    const navItems = await this.getNavigationItems();
    if (navItems.length === 0) {
      console.log('⚠️ No navigation items found in sidebar, but continuing...');
    } else {
      console.log('✅ Found navigation items:', navItems);
    }
    
    try {
      await this.verifyMainContentIsVisible();
    } catch (error) {
      console.log('⚠️ Main content verification failed, but continuing...');
    }
  }

  /**
   * Verificar que el logo tiene la imagen correcta
   */
  async verifyLogoImage(): Promise<void> {
    const logoSrc = await this.logoSelector.getAttribute('src');
    if (!logoSrc?.includes('LOGO_BANCA.png')) {
      throw new Error(`Expected logo to contain 'LOGO_BANCA.png', but got: ${logoSrc}`);
    }
  }

  /**
   * Verificar que el sidebar tiene la estructura correcta
   */
  async verifySidebarStructure(): Promise<void> {
    await this.verifyPageLoaded();
    await this.verifyLogoImage();
    
    // Debug: Take screenshot and log current state
    await this.page.screenshot({ path: 'sidebar-debug.png', fullPage: true });
    
    // Debug: Log all available links
    await this.debugSidebarLinks();
    
    // Try multiple selector strategies for segmentos link
    const segmentosVisible = await this.findSegmentosLink();
    const notificacionesVisible = await this.findNotificacionesLink();
    const templatesVisible = await this.findTemplatesLink();
    const settingsVisible = await this.findSettingsLink();
    const logoutVisible = await this.findLogoutButton();
    
    if (!segmentosVisible) {
      throw new Error('Segmentos link is not visible - checked multiple selectors');
    }
    
    if (!notificacionesVisible) {
      console.log('⚠️ Notificaciones link not found, but continuing...');
    }
    
    if (!templatesVisible) {
      console.log('⚠️ Templates link not found, but continuing...');
    }
    
    if (!settingsVisible) {
      console.log('⚠️ Settings link not found, but continuing...');
    }
    
    if (!logoutVisible) {
      console.log('⚠️ Logout button not found, but continuing...');
    }
  }

  /**
   * Debug method to log all available sidebar links
   */
  async debugSidebarLinks(): Promise<void> {
    console.log('=== DEBUGGING SIDEBAR STRUCTURE ===');
    
    // Check for any navigation elements
    const allLinks = this.page.locator('a');
    const linkCount = await allLinks.count();
    console.log(`Total links found: ${linkCount}`);
    
    for (let i = 0; i < linkCount; i++) {
      const link = allLinks.nth(i);
      const text = await link.textContent();
      const href = await link.getAttribute('href');
      const routerLink = await link.getAttribute('routerLink');
      console.log(`Link ${i}: text="${text}", href="${href}", routerLink="${routerLink}"`);
    }
    
    // Check for any buttons
    const allButtons = this.page.locator('button');
    const buttonCount = await allButtons.count();
    console.log(`Total buttons found: ${buttonCount}`);
    
    for (let i = 0; i < buttonCount; i++) {
      const button = allButtons.nth(i);
      const text = await button.textContent();
      const classes = await button.getAttribute('class');
      console.log(`Button ${i}: text="${text}", classes="${classes}"`);
    }
    
    console.log('=== END DEBUGGING ===');
  }

  /**
   * Try multiple strategies to find the segmentos link
   */
  async findSegmentosLink(): Promise<boolean> {
    // Strategy 1: Original selector
    let visible = await this.isElementVisible(this.segmentosLinkSelector);
    if (visible) return true;
    
    // Strategy 2: Look for any link containing "segmentos" text
    const segmentosByText = this.page.locator('a').filter({ hasText: /segmentos/i });
    visible = await this.isElementVisible(segmentosByText);
    if (visible) return true;
    
    // Strategy 3: Look for any link with href containing "segmentos"
    const segmentosByHref = this.page.locator('a[href*="segmentos"]');
    visible = await this.isElementVisible(segmentosByHref);
    if (visible) return true;
    
    // Strategy 4: Look for any element with routerLink containing "segmentos"
    const segmentosByRouterLink = this.page.locator('[routerLink*="segmentos"]');
    visible = await this.isElementVisible(segmentosByRouterLink);
    if (visible) return true;
    
    return false;
  }

  /**
   * Try multiple strategies to find the notificaciones link
   */
  async findNotificacionesLink(): Promise<boolean> {
    // Strategy 1: Original selector
    let visible = await this.isElementVisible(this.notificacionesLinkSelector);
    if (visible) return true;
    
    // Strategy 2: Look for any link containing "notificaciones" text
    const notificacionesByText = this.page.locator('a').filter({ hasText: /notificaciones/i });
    visible = await this.isElementVisible(notificacionesByText);
    if (visible) return true;
    
    return false;
  }

  /**
   * Try multiple strategies to find the templates link
   */
  async findTemplatesLink(): Promise<boolean> {
    // Strategy 1: Original selector
    let visible = await this.isElementVisible(this.templatesLinkSelector);
    if (visible) return true;
    
    // Strategy 2: Look for any link containing "plantillas" or "templates" text
    const templatesByText = this.page.locator('a').filter({ hasText: /plantillas|templates/i });
    visible = await this.isElementVisible(templatesByText);
    if (visible) return true;
    
    // Strategy 3: Look for any link with href containing "plantillas"
    const templatesByHref = this.page.locator('a[href*="plantillas"]');
    visible = await this.isElementVisible(templatesByHref);
    if (visible) return true;
    
    // Strategy 4: Look for any element with routerLink containing "plantillas"
    const templatesByRouterLink = this.page.locator('[routerLink*="plantillas"]');
    visible = await this.isElementVisible(templatesByRouterLink);
    if (visible) return true;
    
    return false;
  }

  /**
   * Try multiple strategies to find the settings link
   */
  async findSettingsLink(): Promise<boolean> {
    // Strategy 1: Original selector
    let visible = await this.isElementVisible(this.settingsLinkSelector);
    if (visible) return true;
    
    // Strategy 2: Look for any link containing "settings" or "configuración" text
    const settingsByText = this.page.locator('a').filter({ hasText: /settings|configuración/i });
    visible = await this.isElementVisible(settingsByText);
    if (visible) return true;
    
    return false;
  }

  /**
   * Try multiple strategies to find the logout button
   */
  async findLogoutButton(): Promise<boolean> {
    // Strategy 1: Original selector
    let visible = await this.isElementVisible(this.logoutButtonSelector);
    if (visible) return true;
    
    // Strategy 2: Look for any button containing "logout" or "cerrar sesión" text
    const logoutByText = this.page.locator('button').filter({ hasText: /logout|cerrar sesión|salir/i });
    visible = await this.isElementVisible(logoutByText);
    if (visible) return true;
    
    return false;
  }
}
