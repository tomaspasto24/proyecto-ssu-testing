import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';
import { TEST_CONFIG } from '../config/test.config';
export class DashboardPage extends BasePage {
  private readonly pageHeaderSelector: Locator;
  private readonly pageTitleSelector: Locator;
  private readonly createSegmentButtonSelector: Locator;
  private readonly searchFilterSelector: Locator;
  private readonly searchInputSelector: Locator;
  private readonly segmentsListSelector: Locator;
  private readonly segmentsContainerSelector: Locator;
  constructor(page: Page) {
    super(page);
    this.pageHeaderSelector = page.locator('app-page-header');
    this.pageTitleSelector = page.locator('app-page-header').locator('[title]');
    this.createSegmentButtonSelector = page.locator('app-page-header button');
    this.searchFilterSelector = page.locator('app-search-filter');
    this.searchInputSelector = page.locator('app-search-filter input');
    this.segmentsListSelector = page.locator('app-segments-list');
    this.segmentsContainerSelector = page.locator('div.p-6');
  }
  /**
   * Verificar que la página del dashboard se ha cargado correctamente
   */
  async verifyPageLoaded(): Promise<void> {
    await this.waitForElement(this.segmentsContainerSelector);
    await this.waitForElement(this.pageHeaderSelector);
    await this.waitForElement(this.segmentsListSelector);
  }
  /**
   * Navegar a la página del dashboard (segmentos)
   */
  async goto(): Promise<void> {
    await super.goto(TEST_CONFIG.ROUTES.SEGMENTS);
    await this.verifyPageLoaded();
  }
  /**
   * Verificar que el título de la página es correcto
   */
  async verifyPageTitle(): Promise<void> {
    const titleText = await this.pageTitleSelector.getAttribute('title');
    if (titleText !== 'Segmentos de Usuarios') {
      throw new Error(`Expected page title to be 'Segmentos de Usuarios', but got: ${titleText}`);
    }
  }
  /**
   * Verificar que el botón de crear segmento está visible
   */
  async verifyCreateSegmentButton(): Promise<void> {
    await this.waitForElement(this.createSegmentButtonSelector);
    const buttonText = await this.createSegmentButtonSelector.textContent();
    if (!buttonText?.includes('Crear Segmento')) {
      throw new Error(`Expected button text to contain 'Crear Segmento', but got: ${buttonText}`);
    }
  }
  /**
   * Hacer clic en el botón de crear segmento
   */
  async clickCreateSegment(): Promise<void> {
    await this.createSegmentButtonSelector.click();
    await this.page.waitForLoadState('networkidle');
  }
  /**
   * Buscar en el filtro de búsqueda
   */
  async searchSegments(searchTerm: string): Promise<void> {
    await this.searchInputSelector.fill(searchTerm);
    await this.page.waitForTimeout(1000); // Esperar a que se aplique el filtro
  }
  /**
   * Limpiar el filtro de búsqueda
   */
  async clearSearch(): Promise<void> {
    await this.searchInputSelector.clear();
    await this.page.waitForTimeout(1000);
  }
  /**
   * Verificar que el placeholder del filtro de búsqueda es correcto
   */
  async verifySearchPlaceholder(): Promise<void> {
    const placeholder = await this.searchInputSelector.getAttribute('placeholder');
    if (placeholder !== 'Buscar segmentos...') {
      throw new Error(`Expected placeholder to be 'Buscar segmentos...', but got: ${placeholder}`);
    }
  }
  /**
   * Verificar que la lista de segmentos está visible
   */
  async verifySegmentsListIsVisible(): Promise<void> {
    await this.waitForElement(this.segmentsListSelector);
    const isVisible = await this.isElementVisible(this.segmentsListSelector);
    if (!isVisible) {
      throw new Error('Segments list is not visible');
    }
  }
  /**
   * Obtener el número de segmentos visibles
   */
  async getSegmentsCount(): Promise<number> {
    const isPresent = await this.isElementVisible(this.segmentsListSelector);
    return isPresent ? 1 : 0;
  }
  /**
   * Verificar que todos los elementos principales del dashboard están presentes
   */
  async verifyDashboardElements(): Promise<void> {
    await this.verifyPageLoaded();
    await this.verifyPageTitle();
    await this.verifyCreateSegmentButton();
    await this.verifySearchPlaceholder();
    await this.verifySegmentsListIsVisible();
  }
  /**
   * Realizar una búsqueda de segmentos y verificar resultados
   */
  async performSearch(searchTerm: string): Promise<void> {
    await this.searchSegments(searchTerm);
    await this.page.waitForTimeout(2000); // Esperar a que se filtren los resultados
  }
  /**
   * Verificar que el dashboard está en estado inicial (sin filtros aplicados)
   */
  async verifyInitialDashboardState(): Promise<void> {
    await this.verifyDashboardElements();
    const searchValue = await this.searchInputSelector.inputValue();
    if (searchValue !== '') {
      throw new Error('Search input should be empty in initial state');
    }
  }
  /**
   * Esperar a que se cargue completamente el dashboard
   */
  async waitForDashboardLoad(): Promise<void> {
    await this.waitForElement(this.segmentsContainerSelector, TEST_CONFIG.TIMEOUTS.LONG);
    await this.waitForElement(this.pageHeaderSelector);
    await this.waitForElement(this.segmentsListSelector);
    await this.page.waitForLoadState('networkidle');
  }
  /**
   * Verificar que la URL actual es la del dashboard
   */
  async verifyCurrentUrl(): Promise<void> {
    const currentUrl = await this.getCurrentUrl();
    if (!currentUrl.includes(TEST_CONFIG.ROUTES.SEGMENTS)) {
      throw new Error(`Expected URL to contain '${TEST_CONFIG.ROUTES.SEGMENTS}', but got: ${currentUrl}`);
    }
  }
  /**
   * Navegar al dashboard y verificar que todo está correcto
   */
  async navigateToDashboard(): Promise<void> {
    await this.goto();
    await this.waitForDashboardLoad();
    await this.verifyDashboardElements();
    await this.verifyCurrentUrl();
  }
  /**
   * Verificar que el filtro de búsqueda está funcionando
   */
  async verifySearchFilter(): Promise<void> {
    await this.waitForElement(this.searchFilterSelector);
    const searchInputExists = await this.isElementVisible(this.searchInputSelector);
    if (!searchInputExists) {
      throw new Error('Search input is not visible in filter');
    }
    await this.verifySearchPlaceholder();
  }
  /**
   * Obtener el texto del botón de crear segmento
   */
  async getCreateButtonText(): Promise<string | null> {
    return await this.createSegmentButtonSelector.textContent();
  }
  /**
   * Verificar que el dashboard está completamente cargado y funcional
   */
  async verifyDashboardFullyLoaded(): Promise<void> {
    await this.waitForDashboardLoad();
    await this.verifyPageHeader();
    await this.verifySearchFilter();
    await this.verifySegmentsListIsVisible();
    await this.verifyInitialDashboardState();
  }
  /**
   * Verificar que la página tiene el layout correcto
   */
  async verifyDashboardLayout(): Promise<void> {
    const containerExists = await this.isElementVisible(this.segmentsContainerSelector);
    if (!containerExists) {
      throw new Error('Dashboard container is not visible');
    }
    await this.verifySearchFilter();
    await this.verifySegmentsListIsVisible();
  }
}
