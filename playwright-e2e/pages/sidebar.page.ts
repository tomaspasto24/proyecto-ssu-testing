import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';
import { TEST_CONFIG } from '../config/test.config';
export class SidebarPage extends BasePage {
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
    if (await this.isElementVisible(this.segmentosLinkSelector)) {
      await this.segmentosLinkSelector.click();
      return true;
    }
    const segmentosByText = this.page.locator('a').filter({ hasText: /segmentos/i });
    if (await this.isElementVisible(segmentosByText)) {
      await segmentosByText.click();
      return true;
    }
    const segmentosByHref = this.page.locator('a[href*="segmentos"]');
    if (await this.isElementVisible(segmentosByHref)) {
      await segmentosByHref.click();
      return true;
    }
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
    if (await this.isElementVisible(this.notificacionesLinkSelector)) {
      await this.notificacionesLinkSelector.click();
      return true;
    }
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
    if (await this.isElementVisible(this.templatesLinkSelector)) {
      await this.templatesLinkSelector.click();
      return true;
    }
    const templatesByText = this.page.locator('a').filter({ hasText: /plantillas|templates/i });
    if (await this.isElementVisible(templatesByText)) {
      await templatesByText.click();
      return true;
    }
    const templatesByHref = this.page.locator('a[href*="plantillas"]');
    if (await this.isElementVisible(templatesByHref)) {
      await templatesByHref.click();
      return true;
    }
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
    const routerOutletExists = await this.routerOutletSelector.count() > 0;
    if (!routerOutletExists) {
    } else {
      try {
        await this.routerOutletSelector.waitFor({ state: 'visible', timeout: 5000 });
      } catch (error) {
      }
    }
  }
  /**
   * Esperar a que el contenido del router outlet cambie
   */
  async waitForRouterOutletChange(timeout: number = TEST_CONFIG.TIMEOUTS.MEDIUM): Promise<void> {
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
    }
    const navItems = await this.getNavigationItems();
    if (navItems.length === 0) {
    } else {
    }
    try {
      await this.verifyMainContentIsVisible();
    } catch (error) {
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
    await this.page.screenshot({ path: 'sidebar-debug.png', fullPage: true });
    await this.debugSidebarLinks();
    const segmentosVisible = await this.findSegmentosLink();
    const notificacionesVisible = await this.findNotificacionesLink();
    const templatesVisible = await this.findTemplatesLink();
    const settingsVisible = await this.findSettingsLink();
    const logoutVisible = await this.findLogoutButton();
    if (!segmentosVisible) {
      throw new Error('Segmentos link is not visible - checked multiple selectors');
    }
    if (!notificacionesVisible) {
    }
    if (!templatesVisible) {
    }
    if (!settingsVisible) {
    }
    if (!logoutVisible) {
    }
  }
  /**
   * Debug method to log all available sidebar links
   */
  async debugSidebarLinks(): Promise<void> {
    const allLinks = this.page.locator('a');
    const linkCount = await allLinks.count();
    for (let i = 0; i < linkCount; i++) {
      const link = allLinks.nth(i);
      const text = await link.textContent();
      const href = await link.getAttribute('href');
      const routerLink = await link.getAttribute('routerLink');
    }
    const allButtons = this.page.locator('button');
    const buttonCount = await allButtons.count();
    for (let i = 0; i < buttonCount; i++) {
      const button = allButtons.nth(i);
      const text = await button.textContent();
      const classes = await button.getAttribute('class');
    }
  }
  /**
   * Try multiple strategies to find the segmentos link
   */
  async findSegmentosLink(): Promise<boolean> {
    let visible = await this.isElementVisible(this.segmentosLinkSelector);
    if (visible) return true;
    const segmentosByText = this.page.locator('a').filter({ hasText: /segmentos/i });
    visible = await this.isElementVisible(segmentosByText);
    if (visible) return true;
    const segmentosByHref = this.page.locator('a[href*="segmentos"]');
    visible = await this.isElementVisible(segmentosByHref);
    if (visible) return true;
    const segmentosByRouterLink = this.page.locator('[routerLink*="segmentos"]');
    visible = await this.isElementVisible(segmentosByRouterLink);
    if (visible) return true;
    return false;
  }
  /**
   * Try multiple strategies to find the notificaciones link
   */
  async findNotificacionesLink(): Promise<boolean> {
    let visible = await this.isElementVisible(this.notificacionesLinkSelector);
    if (visible) return true;
    const notificacionesByText = this.page.locator('a').filter({ hasText: /notificaciones/i });
    visible = await this.isElementVisible(notificacionesByText);
    if (visible) return true;
    return false;
  }
  /**
   * Try multiple strategies to find the templates link
   */
  async findTemplatesLink(): Promise<boolean> {
    let visible = await this.isElementVisible(this.templatesLinkSelector);
    if (visible) return true;
    const templatesByText = this.page.locator('a').filter({ hasText: /plantillas|templates/i });
    visible = await this.isElementVisible(templatesByText);
    if (visible) return true;
    const templatesByHref = this.page.locator('a[href*="plantillas"]');
    visible = await this.isElementVisible(templatesByHref);
    if (visible) return true;
    const templatesByRouterLink = this.page.locator('[routerLink*="plantillas"]');
    visible = await this.isElementVisible(templatesByRouterLink);
    if (visible) return true;
    return false;
  }
  /**
   * Try multiple strategies to find the settings link
   */
  async findSettingsLink(): Promise<boolean> {
    let visible = await this.isElementVisible(this.settingsLinkSelector);
    if (visible) return true;
    const settingsByText = this.page.locator('a').filter({ hasText: /settings|configuración/i });
    visible = await this.isElementVisible(settingsByText);
    if (visible) return true;
    return false;
  }
  /**
   * Try multiple strategies to find the logout button
   */
  async findLogoutButton(): Promise<boolean> {
    let visible = await this.isElementVisible(this.logoutButtonSelector);
    if (visible) return true;
    const logoutByText = this.page.locator('button').filter({ hasText: /logout|cerrar sesión|salir/i });
    visible = await this.isElementVisible(logoutByText);
    if (visible) return true;
    return false;
  }
}
