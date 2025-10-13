import { Page, Locator } from "@playwright/test";
import { BasePage } from "./base.page";
import { TEST_CONFIG } from "../config/test.config";

/**
 * Segments page object following Page Object Model pattern
 */
export class SegmentsPage extends BasePage {
  private readonly segmentsGridSelector: Locator;
  private readonly segmentCardsSelector: Locator;
  private readonly loadingMessageSelector: Locator;
  private readonly noSegmentsMessageSelector: Locator;
  private readonly errorMessageSelector: Locator;
  private readonly createButtonSelector: Locator;
  private readonly pageHeaderSelector: Locator;
  private readonly searchFilterSelector: Locator;
  private readonly viewButtonSelector: Locator;
  private readonly editButtonSelector: Locator;
  private readonly copyButtonSelector: Locator;
  private readonly deleteButtonSelector: Locator;

  constructor(page: Page) {
    super(page);

    // Buscar el contenedor principal de la grilla de segmentos
    this.segmentsGridSelector = page.locator("div.grid").first();
    this.segmentCardsSelector = page.locator("app-card");
    this.loadingMessageSelector = page.getByText("Cargando segmentos...");
    this.noSegmentsMessageSelector = page.getByText(
      "No hay segmentos disponibles"
    );
    this.errorMessageSelector = page.locator(".bg-red-100");
    this.createButtonSelector = page.getByRole("button", {
      name: /crear segmento/i,
    });
    this.pageHeaderSelector = page.locator("app-page-header");
    this.searchFilterSelector = page.locator("app-search-filter");

    this.viewButtonSelector = page.locator(
      'app-icon-button[icon="visibility"]'
    );
    this.editButtonSelector = page.locator('app-icon-button[icon="edit"]');
    this.copyButtonSelector = page.locator(
      'app-icon-button[icon="content_copy"]'
    );
    this.deleteButtonSelector = page.locator('app-icon-button[icon="delete"]');
  }

  /**
   * Verificar que la página de segmentos se ha cargado correctamente
   */
  async verifyPageLoaded(): Promise<void> {
    // Wait for the segments list component to be present
    const segmentsList = this.page.locator("app-segments-list");
    await this.waitForElement(segmentsList);
    
    // Wait for either the grid, loading message, empty message, or error message to appear
    await this.page.waitForFunction(
      () => {
        const grid = document.querySelector("div.grid");
        const loading = Array.from(document.querySelectorAll("p")).find(
          (p) => p.textContent?.includes("Cargando segmentos...")
        );
        const empty = Array.from(document.querySelectorAll("p")).find(
          (p) => p.textContent?.includes("No hay segmentos disponibles")
        );
        const error = document.querySelector(".bg-red-100");
        return grid || loading || empty || error;
      },
      { timeout: 15000 }
    );
  }

  /**
   * Navegar a la página de segmentos
   */
  async goto(): Promise<void> {
    await super.goto("/segmentos");
    await this.verifyPageLoaded();
  }

  /**
   * Verificar que el header de la página está visible
   */
  async verifyPageHeaderIsVisible(): Promise<void> {
    await this.waitForElement(this.pageHeaderSelector);
    const isVisible = await this.isElementVisible(this.pageHeaderSelector);
    if (!isVisible) {
      throw new Error("Page header is not visible");
    }
  }

  /**
   * Verificar que el botón de crear segmento está visible
   */
  async verifyCreateButtonIsVisible(): Promise<void> {
    const isVisible = await this.isElementVisible(this.createButtonSelector);
    if (!isVisible) {
      throw new Error("Create segment button is not visible");
    }
  }

  /**
   * Verificar que el filtro de búsqueda está visible
   */
  async verifySearchFilterIsVisible(): Promise<void> {
    const isVisible = await this.isElementVisible(this.searchFilterSelector);
    if (!isVisible) {
      throw new Error("Search filter is not visible");
    }
  }

  /**
   * Hacer clic en el botón de crear segmento
   */
  async clickCreateButton(): Promise<void> {
    await this.createButtonSelector.click();
    await this.page.waitForTimeout(1000);
  }

  /**
   * Verificar que la grilla de segmentos está visible
   */
  async verifySegmentsGridIsVisible(): Promise<void> {
    // Wait for content to load
    await this.waitForSegmentsLoad();
    
    // Check if there are segments - if yes, grid should be visible
    const segmentsCount = await this.getSegmentsCount();
    if (segmentsCount > 0) {
      const isVisible = await this.isElementVisible(this.segmentsGridSelector);
      if (!isVisible) {
        throw new Error("Segments grid is not visible despite having segments");
      }
    }
    // If no segments, that's ok - empty message should be shown instead
  }

  /**
   * Obtener el número de segmentos visibles
   */
  async getSegmentsCount(): Promise<number> {
    return await this.segmentCardsSelector.count();
  }

  /**
   * Verificar si hay segmentos cargando
   */
  async isLoading(): Promise<boolean> {
    return await this.isElementVisible(this.loadingMessageSelector);
  }

  /**
   * Verificar si no hay segmentos disponibles
   */
  async hasNoSegments(): Promise<boolean> {
    return await this.isElementVisible(this.noSegmentsMessageSelector);
  }

  /**
   * Verificar si hay un mensaje de error
   */
  async hasError(): Promise<boolean> {
    return await this.isElementVisible(this.errorMessageSelector);
  }

  /**
   * Obtener el mensaje de error si existe
   */
  async getErrorMessage(): Promise<string | null> {
    if (await this.hasError()) {
      return await this.errorMessageSelector.textContent();
    }
    return null;
  }

  /**
   * Hacer clic en el botón de ver de un segmento específico
   */
  async clickViewSegment(index: number = 0): Promise<void> {
    const viewButtons = this.page.locator(
      'app-icon-button[icon="visibility"]'
    );
    await viewButtons.nth(index).click();
    await this.page.waitForLoadState("networkidle");
  }

  /**
   * Hacer clic en el botón de editar de un segmento específico
   */
  async clickEditSegment(index: number = 0): Promise<void> {
    const editButtons = this.page.locator('app-icon-button[icon="edit"]');
    await editButtons.nth(index).click();
    await this.page.waitForLoadState("networkidle");
  }

  /**
   * Hacer clic en el botón de copiar de un segmento específico
   */
  async clickCopySegment(index: number = 0): Promise<void> {
    const copyButtons = this.page.locator(
      'app-icon-button[icon="content_copy"]'
    );
    await copyButtons.nth(index).click();
    await this.page.waitForLoadState("networkidle");
  }

  /**
   * Hacer clic en el botón de eliminar de un segmento específico
   */
  async clickDeleteSegment(index: number = 0): Promise<void> {
    const deleteButtons = this.page.locator('app-icon-button[icon="delete"]');
    await deleteButtons.nth(index).click();
    await this.page.waitForLoadState("networkidle");
  }

  /**
   * Obtener información de un segmento específico
   */
  async getSegmentInfo(index: number = 0): Promise<{
    title: string | null;
    channel: string | null;
    users: string | null;
    lastUsed: string | null;
  }> {
    const segmentCard = this.segmentCardsSelector.nth(index);

    const title = await segmentCard.locator("[title]").getAttribute("title");
    const channel = await segmentCard
      .locator("[channel]")
      .getAttribute("channel");
    const users = await segmentCard.locator("[users]").getAttribute("users");
    const lastUsed = await segmentCard
      .locator("[lastUsed]")
      .getAttribute("lastUsed");

    return { title, channel, users, lastUsed };
  }

  /**
   * Verificar que todos los botones de acción están presentes en un segmento
   */
  async verifySegmentActionButtons(index: number = 0): Promise<void> {
    const segmentCard = this.segmentCardsSelector.nth(index);

    const viewButton = segmentCard.locator(
      'app-icon-button[icon="visibility"]'
    );
    const editButton = segmentCard.locator('app-icon-button[icon="edit"]');
    const copyButton = segmentCard.locator(
      'app-icon-button[icon="content_copy"]'
    );
    const deleteButton = segmentCard.locator('app-icon-button[icon="delete"]');

    const viewVisible = await this.isElementVisible(viewButton);
    const editVisible = await this.isElementVisible(editButton);
    const copyVisible = await this.isElementVisible(copyButton);
    const deleteVisible = await this.isElementVisible(deleteButton);

    if (!viewVisible || !editVisible || !copyVisible || !deleteVisible) {
      throw new Error(
        "Not all action buttons are visible in segment card"
      );
    }
  }

  /**
   * Esperar a que los segmentos se carguen completamente
   */
  async waitForSegmentsLoad(): Promise<void> {
    await this.page.waitForFunction(
      () => {
        const loadingText = Array.from(document.querySelectorAll("p")).find(
          (p) => p.textContent?.includes("Cargando segmentos...")
        );
        const segments = document.querySelectorAll("app-card");
        const emptyText = Array.from(document.querySelectorAll("p")).find(
          (p) => p.textContent?.includes("No hay segmentos disponibles")
        );
        const errorDiv = document.querySelector(".bg-red-100");
        
        // Loading finished if we have segments, empty message, error, or no loading text
        return !loadingText && (segments.length > 0 || emptyText || errorDiv);
      },
      { timeout: TEST_CONFIG.TIMEOUTS.LONG }
    );

    await this.page.waitForLoadState("networkidle");
  }

  /**
   * Verificar que la página de segmentos está en estado inicial
   */
  async verifyInitialState(): Promise<void> {
    await this.verifyPageLoaded();
    await this.verifyPageHeaderIsVisible();
    await this.waitForSegmentsLoad();

    if (await this.hasError()) {
      const errorMsg = await this.getErrorMessage();
      throw new Error(`Segments page has error: ${errorMsg}`);
    }
  }

  /**
   * Verificar que la página de segmentos es accesible
   */
  async verifyPageAccessible(): Promise<void> {
    try {
      await this.verifyInitialState();
    } catch (error) {
      console.warn("Segments page might not be accessible:", error);
      throw new Error(
        "Segments page is not accessible - route might be commented out"
      );
    }
  }

  /**
   * Obtener el estado actual de la página de segmentos
   */
  async getPageState(): Promise<{
    isLoading: boolean;
    hasSegments: boolean;
    hasError: boolean;
    segmentsCount: number;
    errorMessage: string | null;
  }> {
    return {
      isLoading: await this.isLoading(),
      hasSegments: (await this.getSegmentsCount()) > 0,
      hasError: await this.hasError(),
      segmentsCount: await this.getSegmentsCount(),
      errorMessage: await this.getErrorMessage(),
    };
  }

  /**
   * Verificar que el título de la página es correcto
   */
  async verifyPageTitle(): Promise<void> {
    const pageTitle = await this.pageHeaderSelector.textContent();
    if (!pageTitle?.includes("Segmentos")) {
      throw new Error(
        `Expected page title to contain 'Segmentos', but got: ${pageTitle}`
      );
    }
  }

  /**
   * Verificar que el botón de crear tiene el texto correcto
   */
  async verifyCreateButtonText(): Promise<void> {
    const buttonText = await this.createButtonSelector.textContent();
    if (!buttonText?.includes("Crear Segmento")) {
      throw new Error(
        `Expected button text to contain 'Crear Segmento', but got: ${buttonText}`
      );
    }
  }

  /**
   * Buscar segmentos usando el filtro de búsqueda
   */
  async searchSegments(searchText: string): Promise<void> {
    const searchInput = this.page.locator('input[placeholder="Buscar segmentos..."]');
    await searchInput.fill(searchText);
    await this.page.waitForTimeout(1000);
  }

  /**
   * Verificar que el componente de lista de segmentos está visible
   */
  async verifySegmentsListIsVisible(): Promise<void> {
    const segmentsList = this.page.locator("app-segments-list");
    const isVisible = await this.isElementVisible(segmentsList);
    if (!isVisible) {
      throw new Error("Segments list component is not visible");
    }
  }
}

