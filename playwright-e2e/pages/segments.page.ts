import { Page, Locator } from "@playwright/test";
import { BasePage } from "./base.page";
import { TEST_CONFIG } from "../config/test.config";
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
    const segmentsList = this.page.locator("app-segments-list");
    await this.waitForElement(segmentsList);
    await this.page.waitForFunction(
      () => {
        const grid = document.querySelector("div.grid");
        const loading = Array.from(document.querySelectorAll("p")).find((p) =>
          p.textContent?.includes("Cargando segmentos...")
        );
        const empty = Array.from(document.querySelectorAll("p")).find((p) =>
          p.textContent?.includes("No hay segmentos disponibles")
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
    await this.waitForSegmentsLoad();
    const segmentsCount = await this.getSegmentsCount();
    if (segmentsCount > 0) {
      const isVisible = await this.isElementVisible(this.segmentsGridSelector);
      if (!isVisible) {
        throw new Error("Segments grid is not visible despite having segments");
      }
    }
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
    const viewButtons = this.page.locator('app-icon-button[icon="visibility"]');
    await this.page.keyboard.press('Escape');
    await this.page.waitForTimeout(500);
    try {
      await viewButtons.nth(index).click({ force: true });
    } catch (error) {
      await viewButtons.nth(index).click();
    }
    await this.page.waitForLoadState("networkidle");
  }
  /**
   * Hacer clic en el botón de editar de un segmento específico
   */
  async clickEditSegment(index: number = 0): Promise<void> {
    const editButtons = this.page.locator('app-icon-button[icon="edit"]');
    await this.page.keyboard.press('Escape');
    await this.page.waitForTimeout(500);
    try {
      await editButtons.nth(index).click({ force: true });
    } catch (error) {
      await editButtons.nth(index).click();
    }
    await this.page.waitForLoadState("networkidle");
  }
  /**
   * Hacer clic en el botón de copiar de un segmento específico
   */
  async clickCopySegment(index: number = 0): Promise<void> {
    const copyButtons = this.page.locator(
      'app-icon-button[icon="content_copy"]'
    );
    await this.page.keyboard.press('Escape');
    await this.page.waitForTimeout(500);
    try {
      await copyButtons.nth(index).click({ force: true });
    } catch (error) {
      await copyButtons.nth(index).click();
    }
    await this.page.waitForLoadState("networkidle");
  }
  /**
   * Hacer clic en el botón de eliminar de un segmento específico
   */
  async clickDeleteSegment(index: number = 0): Promise<void> {
    const deleteButtons = this.page.locator('app-icon-button[icon="delete"]');
    await this.page.keyboard.press('Escape');
    await this.page.waitForTimeout(500);
    try {
      await deleteButtons.nth(index).click({ force: true });
    } catch (error) {
      await deleteButtons.nth(index).click();
    }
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
      throw new Error("Not all action buttons are visible in segment card");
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
        const emptyText = Array.from(document.querySelectorAll("p")).find((p) =>
          p.textContent?.includes("No hay segmentos disponibles")
        );
        const errorDiv = document.querySelector(".bg-red-100");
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
    const searchInput = this.page.locator(
      'input[placeholder="Buscar segmentos..."]'
    );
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
  /**
   * Verificar que el formulario de creación está visible
   */
  async verifyCreateFormIsVisible(): Promise<void> {
    const createForm = this.page.locator("app-segment-form");
    await this.waitForElement(createForm);
    const isVisible = await this.isElementVisible(createForm);
    if (!isVisible) {
      throw new Error("Create segment form is not visible");
    }
  }
  /**
   * Verificar que el formulario de edición está visible
   */
  async verifyEditFormIsVisible(): Promise<void> {
    const editForm = this.page.locator("app-segment-form");
    await this.waitForElement(editForm);
    const isVisible = await this.isElementVisible(editForm);
    if (!isVisible) {
      throw new Error("Edit segment form is not visible");
    }
  }
  /**
   * Llenar el formulario de segmento con los datos proporcionados
   */
  async fillSegmentForm(segmentData: {
    name: string;
    description?: string;
    channel?: string;
    criteria?: string;
  }): Promise<void> {
    const nameSelectors = [
      'input[name="name"]',
      'input[placeholder*="nombre"]',
      'input[placeholder*="Nombre"]',
      'input[formControlName="name"]',
      'input[ng-reflect-name="name"]',
    ];
    let nameInput = null;
    for (const selector of nameSelectors) {
      const element = this.page.locator(selector).first();
      if ((await element.count()) > 0) {
        nameInput = element;
        break;
      }
    }
    if (nameInput) {
      await nameInput.fill(segmentData.name);
    } else {
      const genericInput = this.page.locator('input[type="text"]').first();
      if ((await genericInput.count()) > 0) {
        await genericInput.fill(segmentData.name);
      } else {
        throw new Error("Could not find name input field");
      }
    }
    if (segmentData.description) {
      const descriptionSelectors = [
        'textarea[name="description"]',
        'input[name="description"]',
        'textarea[placeholder*="descripción"]',
        'textarea[formControlName="description"]',
      ];
      let descriptionInput = null;
      for (const selector of descriptionSelectors) {
        const element = this.page.locator(selector).first();
        if ((await element.count()) > 0) {
          descriptionInput = element;
          break;
        }
      }
      if (descriptionInput) {
        await descriptionInput.fill(segmentData.description);
      } else {
      }
    }
    if (segmentData.channel) {
      const channelSelectors = [
        'select[name="channel"]',
        'mat-select[name="channel"]',
        'select[formControlName="channel"]',
        'mat-select[formControlName="channel"]',
      ];
      let channelSelect = null;
      for (const selector of channelSelectors) {
        const element = this.page.locator(selector).first();
        if ((await element.count()) > 0) {
          channelSelect = element;
          break;
        }
      }
      if (channelSelect) {
        try {
          await channelSelect.click();
          await this.page.waitForTimeout(500);
          const option = this.page
            .locator(
              `mat-option:has-text("${segmentData.channel}"), option:has-text("${segmentData.channel}")`
            )
            .first();
          if ((await option.count()) > 0) {
            await option.click();
          } else {
            const firstOption = this.page.locator("mat-option, option").first();
            if ((await firstOption.count()) > 0) {
              await firstOption.click();
            }
          }
        } catch (error) {
        }
      } else {
      }
    }
    if (segmentData.criteria) {
      const criteriaSelectors = [
        'textarea[name="criteria"]',
        'input[name="criteria"]',
        'textarea[placeholder*="criterio"]',
        'textarea[formControlName="criteria"]',
      ];
      let criteriaInput = null;
      for (const selector of criteriaSelectors) {
        const element = this.page.locator(selector).first();
        if ((await element.count()) > 0) {
          criteriaInput = element;
          break;
        }
      }
      if (criteriaInput) {
        await criteriaInput.fill(segmentData.criteria);
      } else {
      }
    }
    try {
      const departmentSelectors = [
        'mat-select[role="combobox"]:has-text("Seleccione departamentos")',
        'mat-select[id="mat-select-3"]',
        "mat-select.mat-mdc-select-multiple",
        "app-dropdown-multiselect-generic mat-select",
      ];
      let departmentSelect = null;
      for (const selector of departmentSelectors) {
        const element = this.page.locator(selector).first();
        if ((await element.count()) > 0) {
          departmentSelect = element;
          break;
        }
      }
      if (departmentSelect) {
        await departmentSelect.click();
        await this.page.waitForTimeout(1500);
        const options = this.page.locator("mat-option");
        const optionCount = await options.count();
        if (optionCount > 0) {
          const firstOption = options.first();
          await firstOption.click();
          await this.page.waitForTimeout(500);
          const selectedText = await departmentSelect.textContent();
        } else {
        }
      } else {
      }
    } catch (error) {
    }
  }
  /**
   * Hacer clic en el botón de guardar del formulario
   */
  async clickSaveButton(): Promise<void> {
    const form = this.page.locator('app-segment-form');
    const saveButton = form.locator('app-button-create[color="black"] button[type="button"]:has-text("Crear")');
    await this.waitForElement(saveButton);
    const isDisabled = await saveButton.getAttribute('disabled');
    if (isDisabled) {
      throw new Error('Save button is disabled');
    }
    const backdrops = this.page.locator('.cdk-overlay-backdrop');
    const backdropCount = await backdrops.count();
    for (let i = 0; i < backdropCount; i++) {
      const backdrop = backdrops.nth(i);
      if (await backdrop.isVisible()) {
        try {
          await backdrop.click({ force: true });
        } catch (error) {
          try {
            await backdrop.dispatchEvent('click');
          } catch (error2) {
            await backdrop.evaluate((el: HTMLElement) => el.click());
          }
        }
        await this.page.waitForTimeout(200);
      }
    }
    try {
      await saveButton.click({ force: true });
    } catch (error) {
    }
    await this.page.waitForTimeout(1000);
  }
  /**
   * Hacer clic en el botón de cancelar del formulario
   */
  async clickCancelButton(): Promise<void> {
    if (this.page.isClosed()) {
      throw new Error('Page has been closed, cannot click cancel button');
    }
    const form = this.page.locator('app-segment-form');
    const cancelButton = form.locator('app-button-create[color="gray"][text="Cancelar"] button[type="button"]:has-text("Cancelar")');
    try {
      await this.waitForElement(cancelButton);
    } catch (error) {
      return;
    }
    const isDisabled = await cancelButton.getAttribute('disabled');
    if (isDisabled) {
      throw new Error('Cancel button is disabled');
    }
    try {
      await this.page.keyboard.press('Escape');
      await this.page.waitForTimeout(500);
    } catch (error) {
    }
    const backdrops = this.page.locator('.cdk-overlay-backdrop');
    const backdropCount = await backdrops.count();
    for (let i = 0; i < backdropCount; i++) {
      const backdrop = backdrops.nth(i);
      if (await backdrop.isVisible()) {
        try {
          await backdrop.click({ force: true });
        } catch (error) {
          try {
            await backdrop.dispatchEvent('click');
          } catch (error2) {
            await backdrop.evaluate((el: HTMLElement) => el.click());
          }
        }
        await this.page.waitForTimeout(200);
      }
    }
    try {
      await cancelButton.click({ force: true });
    } catch (error) {
      try {
        await cancelButton.dispatchEvent('click');
      } catch (error2) {
        try {
          const box = await cancelButton.boundingBox();
          if (box) {
            await this.page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
          } else {
            throw new Error('Could not get button coordinates');
          }
        } catch (error3) {
          if (!this.page.isClosed()) {
            await cancelButton.evaluate((el: HTMLElement) => el.click());
          }
        }
      }
    }
    if (!this.page.isClosed()) {
      await this.page.waitForLoadState("networkidle");
    }
  }
  /**
   * Verificar que se muestra un mensaje de éxito
   */
  async verifySuccessMessage(): Promise<void> {
    const successMessage = this.page
      .locator('.bg-green-100, .success-message, [class*="success"]')
      .first();
    await this.waitForElement(successMessage);
    const isVisible = await this.isElementVisible(successMessage);
    if (!isVisible) {
      throw new Error("Success message is not visible");
    }
  }
  /**
   * Verificar que se muestra un mensaje de error en el formulario
   */
  async verifyFormErrorMessage(): Promise<void> {
    const errorMessage = this.page
      .locator('.bg-red-100, .error-message, [class*="error"]')
      .first();
    await this.waitForElement(errorMessage);
    const isVisible = await this.isElementVisible(errorMessage);
    if (!isVisible) {
      throw new Error("Form error message is not visible");
    }
  }
  /**
   * Obtener el mensaje de error del formulario
   */
  async getFormErrorMessage(): Promise<string | null> {
    const errorMessage = this.page
      .locator('.bg-red-100, .error-message, [class*="error"]')
      .first();
    if (await this.isElementVisible(errorMessage)) {
      return await errorMessage.textContent();
    }
    return null;
  }
  /**
   * Crear un nuevo segmento
   */
  async createSegment(segmentData: {
    name: string;
    description?: string;
    channel?: string;
    criteria?: string;
  }): Promise<void> {
    await this.clickCreateButton();
    await this.verifyCreateFormIsVisible();
    await this.fillSegmentForm(segmentData);
    const viewport = this.page.viewportSize() || { width: 1280, height: 720 };
    const centerX = Math.floor(viewport.width / 2);
    const centerY = Math.floor(viewport.height / 2);
    await this.page.mouse.click(centerX, centerY);
    await this.clickSaveButton();
    try {
      await Promise.race([
        this.page.waitForNavigation({ timeout: 10000 }),
        this.page.waitForLoadState('networkidle', { timeout: 10000 }),
        this.page.waitForTimeout(5000)
      ]);
    } catch (error) {
    }
  }
  /**
   * Editar un segmento existente
   */
  async editSegment(
    index: number,
    segmentData: {
      name?: string;
      description?: string;
      channel?: string;
      criteria?: string;
    }
  ): Promise<void> {
    await this.clickEditSegment(index);
    await this.verifyEditFormIsVisible();
    if (segmentData.name) {
      const nameInput = this.page
        .locator(
          'input[name="name"], input[placeholder*="nombre"], input[placeholder*="Nombre"]'
        )
        .first();
      await nameInput.fill(segmentData.name);
    }
    if (segmentData.description) {
      const descriptionInput = this.page
        .locator(
          'textarea[name="description"], textarea[placeholder*="descripción"], input[name="description"]'
        )
        .first();
      await descriptionInput.fill(segmentData.description);
    }
    if (segmentData.channel) {
      const channelSelect = this.page
        .locator('select[name="channel"], mat-select[name="channel"]')
        .first();
      await channelSelect.click();
      await this.page
        .locator(`mat-option:has-text("${segmentData.channel}")`)
        .first()
        .click();
    }
    if (segmentData.criteria) {
      const criteriaInput = this.page
        .locator(
          'textarea[name="criteria"], input[name="criteria"], textarea[placeholder*="criterio"]'
        )
        .first();
      await criteriaInput.fill(segmentData.criteria);
    }
    await this.clickSaveButton();
  }
  /**
   * Confirmar eliminación de segmento
   */
  async confirmDeleteSegment(): Promise<void> {
    const confirmButton = this.page
      .getByRole("button", { name: /confirmar|sí|yes|eliminar/i })
      .first();
    await confirmButton.click();
    await this.page.waitForLoadState("networkidle");
  }
  /**
   * Cancelar eliminación de segmento
   */
  async cancelDeleteSegment(): Promise<void> {
    const cancelButton = this.page
      .getByRole("button", { name: /cancelar|cancel|no/i })
      .first();
    await cancelButton.click();
    await this.page.waitForLoadState("networkidle");
  }
  /**
   * Verificar que el modal de confirmación de eliminación está visible
   */
  async verifyDeleteConfirmationModal(): Promise<void> {
    const modal = this.page
      .locator('mat-dialog, .modal, [role="dialog"]')
      .first();
    await this.waitForElement(modal);
    const isVisible = await this.isElementVisible(modal);
    if (!isVisible) {
      throw new Error("Delete confirmation modal is not visible");
    }
  }
  /**
   * Buscar un segmento por nombre
   */
  async findSegmentByName(segmentName: string): Promise<number> {
    const segmentCards = this.segmentCardsSelector;
    const count = await segmentCards.count();
    for (let i = 0; i < count; i++) {
      const card = segmentCards.nth(i);
      const title = await card
        .locator("[title], h3, .segment-name")
        .first()
        .textContent();
      if (title?.includes(segmentName)) {
        return i;
      }
    }
    return -1;
  }
  /**
   * Verificar que un segmento existe en la lista
   */
  async verifySegmentExists(segmentName: string): Promise<void> {
    const index = await this.findSegmentByName(segmentName);
    if (index === -1) {
      throw new Error(`Segment with name "${segmentName}" not found`);
    }
  }
  /**
   * Verificar que un segmento no existe en la lista
   */
  async verifySegmentNotExists(segmentName: string): Promise<void> {
    const index = await this.findSegmentByName(segmentName);
    if (index !== -1) {
      throw new Error(`Segment with name "${segmentName}" still exists`);
    }
  }
}
