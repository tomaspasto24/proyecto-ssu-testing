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
  private readonly actionButtonSelector: Locator;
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
    this.actionButtonSelector = page.locator('app-card app-icon-button');
  }
  private getFormFieldSelector(fieldName: string, fieldType: 'input' | 'textarea' | 'select' = 'input'): string {
    const selectors = [
      `${fieldType}[formControlName="${fieldName}"]`,
      `${fieldType}[name="${fieldName}"]`,
      `${fieldType}[placeholder*="${fieldName}"]`
    ];
    return selectors.join(', ');
  }

  private getUsuarioFieldSelector(fieldName: string): string {
    const fieldMappings: { [key: string]: string } = {
      'Género': 'app-segment-criteria app-dropdown-multiselect-generic[name="userGenderSelect"] mat-select',
      'Edad': 'app-segment-criteria app-dropdown-select-generic[name="userAgeOperator"] mat-select',
      'Departamento': 'app-segment-criteria app-dropdown-multiselect-generic[name="userDepartmentSelect"] mat-select',
      'Localidad': 'app-segment-criteria app-dropdown-multiselect-generic[name="userLocationSelect"] mat-select'
    };
    
    return fieldMappings[fieldName] || `app-segment-criteria mat-select:has-text("${fieldName}")`;
  }

  private getActionButtonByIcon(icon: string, index: number = 0): Locator {
    return this.actionButtonSelector.filter({ has: this.page.locator(`[icon="${icon}"]`) }).nth(index);
  }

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
  async goto(): Promise<void> {
    await super.goto("/segmentos");
    await this.verifyPageLoaded();
  }
  async verifyPageHeaderIsVisible(): Promise<void> {
    await this.waitForElement(this.pageHeaderSelector);
    const isVisible = await this.isElementVisible(this.pageHeaderSelector);
    if (!isVisible) {
      throw new Error("Page header is not visible");
    }
  }
  async verifyCreateButtonIsVisible(): Promise<void> {
    const isVisible = await this.isElementVisible(this.createButtonSelector);
    if (!isVisible) {
      throw new Error("Create segment button is not visible");
    }
  }
  async verifySearchFilterIsVisible(): Promise<void> {
    const isVisible = await this.isElementVisible(this.searchFilterSelector);
    if (!isVisible) {
      throw new Error("Search filter is not visible");
    }
  }
  async clickCreateButton(): Promise<void> {
    await this.createButtonSelector.click();
    await this.page.waitForTimeout(2000);
    // Wait for the dialog to be visible
    await this.page.waitForSelector('.custom-modal', { timeout: 5000 }).catch(() => {});
  }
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
  async getSegmentsCount(): Promise<number> {
    return await this.segmentCardsSelector.count();
  }
  async isLoading(): Promise<boolean> {
    return await this.isElementVisible(this.loadingMessageSelector);
  }
  async hasNoSegments(): Promise<boolean> {
    return await this.isElementVisible(this.noSegmentsMessageSelector);
  }
  async hasError(): Promise<boolean> {
    return await this.isElementVisible(this.errorMessageSelector);
  }
  async getErrorMessage(): Promise<string | null> {
    if (await this.hasError()) {
      return await this.errorMessageSelector.textContent();
    }
    return null;
  }
  async clickViewSegment(index: number = 0): Promise<void> {
    const viewButton = this.getActionButtonByIcon("visibility", index);
    await this.page.keyboard.press('Escape');
    await this.page.waitForTimeout(500);
    try {
      await viewButton.click({ force: true });
    } catch (error) {
      await viewButton.click();
    }
    await this.page.waitForLoadState("networkidle");
  }
  async clickEditSegment(index: number = 0): Promise<void> {
    const editButton = this.getActionButtonByIcon("edit", index);
    await this.page.keyboard.press('Escape');
    await this.page.waitForTimeout(500);
    try {
      await editButton.click({ force: true });
    } catch (error) {
      await editButton.click();
    }
    await this.page.waitForLoadState("networkidle");
  }
  async clickCopySegment(index: number = 0): Promise<void> {
    const copyButton = this.getActionButtonByIcon("content_copy", index);
    await this.page.keyboard.press('Escape');
    await this.page.waitForTimeout(500);
    try {
      await copyButton.click({ force: true });
    } catch (error) {
      await copyButton.click();
    }
    await this.page.waitForLoadState("networkidle");
  }
  async clickDeleteSegment(index: number = 0): Promise<void> {
    // First verify that the segment exists at the given index
    const segmentsCount = await this.getSegmentsCount();
    if (index >= segmentsCount) {
      throw new Error(`Segment index ${index} is out of range. Only ${segmentsCount} segments available.`);
    }

    const deleteButton = this.getActionButtonByIcon("delete", index);
    await this.page.keyboard.press('Escape');
    await this.page.waitForTimeout(500);
    
    // Wait for the button to be visible and clickable
    await deleteButton.waitFor({ state: 'visible', timeout: 5000 });
    
    try {
      await deleteButton.click({ force: true });
    } catch (error) {
      // Try alternative click methods
      try {
        await deleteButton.click({ timeout: 5000 });
      } catch (error2) {
        await deleteButton.hover();
        await deleteButton.click({ timeout: 5000 });
      }
    }
    await this.page.waitForLoadState("networkidle");
  }
  async getSegmentInfo(index: number = 0): Promise<{
    title: string | null;
    channel: string | null;
    users: string | null;
    lastUsed: string | null;
  }> {
    const segmentCard = this.segmentCardsSelector.nth(index);
    
    // Get title from h3 element (the actual rendered title)
    const titleElement = segmentCard.locator("h3").first();
    const title = await titleElement.textContent();
    
    // Get channel from badge element
    const channelElement = segmentCard.locator("app-badge").first();
    const channel = await channelElement.textContent();
    
    // Get users count from the text content
    const usersText = await segmentCard.textContent();
    const usersMatch = usersText?.match(/Usuarios:\s*(\d+)/);
    const users = usersMatch ? usersMatch[1] : null;
    
    // Get last used date from the text content
    const lastUsedMatch = usersText?.match(/Última actualización:\s*([^\n]+)/);
    const lastUsed = lastUsedMatch ? lastUsedMatch[1].trim() : null;
    
    return { title, channel, users, lastUsed };
  }
  async verifySegmentActionButtons(index: number = 0): Promise<void> {
    const segmentCard = this.segmentCardsSelector.nth(index);
    const actionButtons = segmentCard.locator('app-icon-button');
    const buttonCount = await actionButtons.count();
    
    if (buttonCount < 4) {
      throw new Error(`Expected 4 action buttons, but found ${buttonCount}`);
    }
    
    const requiredIcons = ['visibility', 'edit', 'content_copy', 'delete'];
    for (const icon of requiredIcons) {
      const button = actionButtons.filter({ has: this.page.locator(`[icon="${icon}"]`) });
      const isVisible = await this.isElementVisible(button);
      if (!isVisible) {
        throw new Error(`Action button with icon "${icon}" is not visible`);
      }
    }
  }
  async waitForSegmentsLoad(): Promise<void> {
    // Wait for the segments list component to be present
    await this.page.waitForSelector("app-segments-list", { timeout: TEST_CONFIG.TIMEOUTS.LONG });
    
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
  async verifyInitialState(): Promise<void> {
    await this.verifyPageLoaded();
    await this.verifyPageHeaderIsVisible();
    await this.waitForSegmentsLoad();
    if (await this.hasError()) {
      const errorMsg = await this.getErrorMessage();
      throw new Error(`Segments page has error: ${errorMsg}`);
    }
  }
  async verifyPageAccessible(): Promise<void> {
    try {
      await this.verifyInitialState();
    } catch (error) {
      throw new Error(
        "Segments page is not accessible - route might be commented out"
      );
    }
  }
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
  async verifyPageTitle(): Promise<void> {
    const pageTitle = await this.pageHeaderSelector.textContent();
    if (!pageTitle?.includes("Segmentos")) {
      throw new Error(
        `Expected page title to contain 'Segmentos', but got: ${pageTitle}`
      );
    }
  }
  async verifyCreateButtonText(): Promise<void> {
    const buttonText = await this.createButtonSelector.textContent();
    if (!buttonText?.includes("Crear Segmento")) {
      throw new Error(
        `Expected button text to contain 'Crear Segmento', but got: ${buttonText}`
      );
    }
  }
  async searchSegments(searchText: string): Promise<void> {
    const searchInput = this.page.locator(
      'input[placeholder="Buscar segmentos..."]'
    );
    await searchInput.fill(searchText);
    await this.page.waitForTimeout(1000);
  }
  async verifySegmentsListIsVisible(): Promise<void> {
    const segmentsList = this.page.locator("app-segments-list");
    const isVisible = await this.isElementVisible(segmentsList);
    if (!isVisible) {
      throw new Error("Segments list component is not visible");
    }
  }
  async verifyCreateFormIsVisible(): Promise<void> {
    const createForm = this.page.locator("app-segment-form");
    await this.waitForElement(createForm);
    const isVisible = await this.isElementVisible(createForm);
    if (!isVisible) {
      throw new Error("Create segment form is not visible");
    }
  }
  async verifyEditFormIsVisible(): Promise<void> {
    const editForm = this.page.locator("app-segment-form");
    await this.waitForElement(editForm);
    const isVisible = await this.isElementVisible(editForm);
    if (!isVisible) {
      throw new Error("Edit segment form is not visible");
    }
  }
  async fillSegmentForm(segmentData: {
    name: string;
    description?: string;
    channel?: string;
    criteria?: string;
  }): Promise<void> {
    // Wait for form to be fully loaded
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(1000);

    // Try multiple selectors for name field
    const nameSelectors = [
      'input[name="name"]',
      'input[formControlName="name"]',
      'input[placeholder*="nombre"]',
      'input[placeholder*="Nombre"]',
      'input[type="text"]'
    ];

    let nameFieldFilled = false;
    for (const selector of nameSelectors) {
      const nameInput = this.page.locator(selector).first();
      if (await nameInput.count() > 0 && await nameInput.isVisible()) {
        try {
      await nameInput.fill(segmentData.name);
          nameFieldFilled = true;
          break;
        } catch (error) {
          continue;
        }
      }
    }

    if (!nameFieldFilled) {
      throw new Error("Could not find or fill name input field");
    }
    if (segmentData.description) {
      const descriptionSelector = this.getFormFieldSelector("description", "textarea");
      const descriptionInput = this.page.locator(descriptionSelector).first();
      
      if (await descriptionInput.count() > 0) {
        await descriptionInput.fill(segmentData.description);
      }
    }
    if (segmentData.channel) {
      const channelSelector = this.getFormFieldSelector("channel", "select");
      const channelSelect = this.page.locator(channelSelector).first();
      
      if (await channelSelect.count() > 0) {
        try {
          await channelSelect.click();
          await this.page.waitForTimeout(500);
          const option = this.page
            .locator(
              `mat-option:has-text("${segmentData.channel}"), option:has-text("${segmentData.channel}")`
            )
            .first();
          if (await option.count() > 0) {
            await option.click();
          } else {
            const firstOption = this.page.locator("mat-option, option").first();
            if (await firstOption.count() > 0) {
              await firstOption.click();
            }
          }
        } catch (error) {
        }
      }
    }
    if (segmentData.criteria) {
      const criteriaSelector = this.getFormFieldSelector("criteria", "textarea");
      const criteriaInput = this.page.locator(criteriaSelector).first();
      
      if (await criteriaInput.count() > 0) {
        await criteriaInput.fill(segmentData.criteria);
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
  async clickSaveButton(): Promise<void> {
    // Wait for form to be fully loaded
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(1000);

    // Try multiple selectors for save button
    const saveButtonSelectors = [
      'app-segment-form app-button-create[color="black"] button[type="button"]:has-text("Crear")',
      'app-segment-form button:has-text("Crear")',
      'button:has-text("Crear")',
      'button[type="submit"]',
      'app-button-create button'
    ];

    let saveButton = null;
    for (const selector of saveButtonSelectors) {
      const element = this.page.locator(selector).first();
      if (await element.count() > 0 && await element.isVisible()) {
        saveButton = element;
        break;
      }
    }

    if (!saveButton) {
      throw new Error('Save button not found');
    }

    const isDisabled = await saveButton.getAttribute('disabled');
    if (isDisabled) {
      throw new Error('Save button is disabled');
    }

    // Clear any backdrop overlays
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
      await saveButton.click({ force: true, timeout: 5000 });
    } catch (error) {
      // Try alternative click methods
      try {
        await saveButton.click({ timeout: 5000 });
      } catch (error2) {
        await saveButton.hover();
        await saveButton.click({ timeout: 5000 });
      }
    }
    await this.page.waitForTimeout(1000);
  }
  async clickCancelButton(): Promise<void> {
    if (this.page.isClosed()) {
      throw new Error('Page has been closed, cannot click cancel button');
    }
    
    // Try multiple selectors for the cancel button
    const cancelSelectors = [
      'app-segment-form app-button-create[color="gray"] button:has-text("Cancelar")',
      'app-segment-form button:has-text("Cancelar")',
      '.custom-modal button:has-text("Cancelar")',
      'button:has-text("Cancelar")'
    ];
    
    let cancelButton = null;
    for (const selector of cancelSelectors) {
      const element = this.page.locator(selector).first();
      if (await element.count() > 0) {
        cancelButton = element;
        break;
      }
    }
    
    if (!cancelButton) {
      // If no cancel button found, try pressing Escape to close the dialog
      await this.page.keyboard.press('Escape');
      await this.page.waitForTimeout(1000);
      return;
    }
    
    try {
      await this.waitForElement(cancelButton, 5000);
    } catch (error) {
      // Try pressing Escape as fallback
      await this.page.keyboard.press('Escape');
      await this.page.waitForTimeout(1000);
      return;
    }
    
    const isDisabled = await cancelButton.getAttribute('disabled');
    if (isDisabled) {
      throw new Error('Cancel button is disabled');
    }
    
    // Close any backdrop overlays first
    const backdrops = this.page.locator('.cdk-overlay-backdrop');
    const backdropCount = await backdrops.count();
    for (let i = 0; i < backdropCount; i++) {
      const backdrop = backdrops.nth(i);
      if (await backdrop.isVisible()) {
        try {
          await backdrop.click({ force: true });
        } catch (error) {
          // Ignore backdrop click errors
        }
        await this.page.waitForTimeout(200);
      }
    }
    
    try {
      await cancelButton.click({ force: true });
    } catch (error) {
      // Fallback to Escape key
      await this.page.keyboard.press('Escape');
    }
    
    if (!this.page.isClosed()) {
      await this.page.waitForLoadState("networkidle");
    }
  }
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
  async getFormErrorMessage(): Promise<string | null> {
    const errorMessage = this.page
      .locator('.bg-red-100, .error-message, [class*="error"]')
      .first();
    if (await this.isElementVisible(errorMessage)) {
      return await errorMessage.textContent();
    }
    return null;
  }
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
  async confirmDeleteSegment(): Promise<void> {
    const confirmButton = this.page
      .getByRole("button", { name: /confirmar|sí|yes|eliminar/i })
      .first();
    await confirmButton.click();
    await this.page.waitForLoadState("networkidle");
  }
  async cancelDeleteSegment(): Promise<void> {
    const cancelButton = this.page
      .getByRole("button", { name: /cancelar|cancel|no/i })
      .first();
    await cancelButton.click();
    await this.page.waitForLoadState("networkidle");
  }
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
  async findSegmentByName(segmentName: string): Promise<number> {
    const segmentCards = this.segmentCardsSelector;
    const count = await segmentCards.count();
    for (let i = 0; i < count; i++) {
      const card = segmentCards.nth(i);
      // Look for the title in the h3 element (which is the actual rendered title)
      const titleElement = card.locator("h3").first();
      const title = await titleElement.textContent();
      if (title?.includes(segmentName)) {
        return i;
      }
    }
    return -1;
  }
  async verifySegmentExists(segmentName: string): Promise<void> {
    const index = await this.findSegmentByName(segmentName);
    if (index === -1) {
      throw new Error(`Segment with name "${segmentName}" not found`);
    }
  }
  async verifySegmentNotExists(segmentName: string): Promise<void> {
    const index = await this.findSegmentByName(segmentName);
    if (index !== -1) {
      throw new Error(`Segment with name "${segmentName}" still exists`);
    }
  }

  private async testUsuarioField(fieldName: string): Promise<void> {
    // Wait for the form to be fully loaded
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(2000);

    // Try to find and click the Usuario tab
    const usuarioTabSelectors = [
      'app-segment-criteria mat-tab-group mat-tab[role="tab"]:has-text("Usuario")',
      'mat-tab:has-text("Usuario")',
      'mat-tab[aria-label*="Usuario"]',
      '[role="tab"]:has-text("Usuario")'
    ];

    let tabClicked = false;
    for (const selector of usuarioTabSelectors) {
      const tab = this.page.locator(selector).first();
      if (await tab.count() > 0 && await tab.isVisible()) {
        try {
          await tab.click();
          await this.page.waitForTimeout(1500);
          tabClicked = true;
                break;
        } catch (error) {
          continue;
        }
      }
    }
    
    if (!tabClicked) {
      console.log('Usuario tab not found or not clickable, continuing with field search');
    }

    const selector = this.getUsuarioFieldSelector(fieldName);
    const element = this.page.locator(selector).first();
    
    if (await element.count() > 0) {
      try {
        const isVisible = await element.isVisible();
        if (isVisible) {
          await element.click();
          await this.page.waitForTimeout(500);
          
          // Wait for options to appear
          await this.page.waitForSelector('mat-option', { timeout: 3000 }).catch(() => {});
          
          const options = this.page.locator('mat-option');
          const optionCount = await options.count();
          if (optionCount > 0) {
            await options.first().click();
            await this.page.waitForTimeout(500);
          } else {
            // If no options, try pressing Escape to close the dropdown
            await this.page.keyboard.press('Escape');
            throw new Error(`${fieldName} field has no options available`);
          }
        } else {
          throw new Error(`${fieldName} field is not visible`);
        }
      } catch (error) {
        // Try pressing Escape in case dropdown is open
        await this.page.keyboard.press('Escape');
        await this.page.waitForTimeout(200);
        throw new Error(`Could not interact with ${fieldName} field: ${error instanceof Error ? error.message : String(error)}`);
      }
    } else {
      // Take a screenshot for debugging
      await this.page.screenshot({ path: `debug-${fieldName.toLowerCase()}-field.png`, fullPage: true });
      throw new Error(`Could not find ${fieldName} field in Usuario tab. Check debug-${fieldName.toLowerCase()}-field.png for details.`);
    }
  }

  async testGenderField(): Promise<void> {
    await this.testUsuarioField("Género");
  }

  async testAgeField(): Promise<void> {
    await this.testUsuarioField("Edad");
  }

  async testDepartmentField(): Promise<void> {
    await this.testUsuarioField("Departamento");
  }

  async testLocationField(): Promise<void> {
    await this.testUsuarioField("Localidad");
  }

  async validateCriteriaFields(): Promise<string[]> {
    const errors: string[] = [];

    const usuarioTab = this.page.locator('app-segment-criteria mat-tab-group mat-tab[role="tab"]:has-text("Usuario")');
    if (await usuarioTab.count() > 0) {
      await usuarioTab.click();
      await this.page.waitForTimeout(1000);
    }

    const criteriaFields = ['Género', 'Edad', 'Departamento', 'Localidad'];

    for (const fieldName of criteriaFields) {
      const selector = this.getUsuarioFieldSelector(fieldName);
      const element = this.page.locator(selector).first();
      
        if (await element.count() > 0) {
          try {
            const isVisible = await element.isVisible();
            if (isVisible) {
                try {
                  await element.click();
                  await this.page.waitForTimeout(500);
                  const options = this.page.locator('mat-option');
                  if (await options.count() === 0) {
                    errors.push(`${fieldName} field has no options available`);
                  }
                  await this.page.keyboard.press('Escape');
                } catch (error) {
                  errors.push(`${fieldName} field is not clickable or functional`);
            }
          } else {
            errors.push(`${fieldName} field is not visible`);
          }
        } catch (error) {
          errors.push(`${fieldName} field interaction failed: ${error instanceof Error ? error.message : String(error)}`);
        }
      } else {
        errors.push(`${fieldName} field not found`);
      }
    }

    return errors;
  }
}
