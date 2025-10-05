// import { Page, Locator } from '@playwright/test';
// import { BasePage } from './base.page';
// import { TEST_CONFIG } from '../config/test.config';

// /**
//  * Templates page object following Page Object Model pattern
//  */
// export class TemplatesPage extends BasePage {
//   // Selectores de elementos en la página
//   private readonly templatesGridSelector: Locator;
//   private readonly templateCardsSelector: Locator;
//   private readonly loadingMessageSelector: Locator;
//   private readonly noTemplatesMessageSelector: Locator;
//   private readonly errorMessageSelector: Locator;
//   private readonly viewButtonSelector: Locator;
//   private readonly editButtonSelector: Locator;
//   private readonly copyButtonSelector: Locator;
//   private readonly deleteButtonSelector: Locator;

//   constructor(page: Page) {
//     super(page);
    
//     // Inicializar selectores
//     this.templatesGridSelector = page.locator('.grid.grid-cols-1');
//     this.templateCardsSelector = page.locator('app-card-template');
//     this.loadingMessageSelector = page.locator('text=Cargando templates...');
//     this.noTemplatesMessageSelector = page.locator('text=No hay templates disponibles');
//     this.errorMessageSelector = page.locator('.bg-red-100');
    
//     // Botones de acción en las tarjetas de template
//     this.viewButtonSelector = page.locator('app-icon-button[icon="visibility"]');
//     this.editButtonSelector = page.locator('app-icon-button[icon="edit"]');
//     this.copyButtonSelector = page.locator('app-icon-button[icon="content_copy"]');
//     this.deleteButtonSelector = page.locator('app-icon-button[icon="delete"]');
//   }

//   /**
//    * Verificar que la página de templates se ha cargado correctamente
//    */
//   async verifyPageLoaded(): Promise<void> {
//     await this.waitForElement(this.templatesGridSelector);
//   }

//   /**
//    * Navegar a la página de templates
//    * Nota: La ruta de templates está comentada en el routing, 
//    * por lo que esta página podría no estar disponible actualmente
//    */
//   async goto(): Promise<void> {
//     // Como la ruta está comentada, intentamos navegar directamente
//     await super.goto('/plantillas');
//     await this.verifyPageLoaded();
//   }

//   /**
//    * Verificar que la grilla de templates está visible
//    */
//   async verifyTemplatesGridIsVisible(): Promise<void> {
//     await this.waitForElement(this.templatesGridSelector);
//     const isVisible = await this.isElementVisible(this.templatesGridSelector);
//     if (!isVisible) {
//       throw new Error('Templates grid is not visible');
//     }
//   }

//   /**
//    * Obtener el número de tarjetas de template visibles
//    */
//   async getTemplatesCount(): Promise<number> {
//     return await this.templateCardsSelector.count();
//   }

//   /**
//    * Verificar si hay templates cargando
//    */
//   async isLoading(): Promise<boolean> {
//     return await this.isElementVisible(this.loadingMessageSelector);
//   }

//   /**
//    * Verificar si no hay templates disponibles
//    */
//   async hasNoTemplates(): Promise<boolean> {
//     return await this.isElementVisible(this.noTemplatesMessageSelector);
//   }

//   /**
//    * Verificar si hay un mensaje de error
//    */
//   async hasError(): Promise<boolean> {
//     return await this.isElementVisible(this.errorMessageSelector);
//   }

//   /**
//    * Obtener el mensaje de error si existe
//    */
//   async getErrorMessage(): Promise<string | null> {
//     if (await this.hasError()) {
//       return await this.errorMessageSelector.textContent();
//     }
//     return null;
//   }

//   /**
//    * Hacer clic en el botón de ver de un template específico
//    */
//   async clickViewTemplate(index: number = 0): Promise<void> {
//     const viewButtons = this.page.locator('app-icon-button[icon="visibility"]');
//     await viewButtons.nth(index).click();
//     await this.page.waitForLoadState('networkidle');
//   }

//   /**
//    * Hacer clic en el botón de editar de un template específico
//    */
//   async clickEditTemplate(index: number = 0): Promise<void> {
//     const editButtons = this.page.locator('app-icon-button[icon="edit"]');
//     await editButtons.nth(index).click();
//     await this.page.waitForLoadState('networkidle');
//   }

//   /**
//    * Hacer clic en el botón de copiar de un template específico
//    */
//   async clickCopyTemplate(index: number = 0): Promise<void> {
//     const copyButtons = this.page.locator('app-icon-button[icon="content_copy"]');
//     await copyButtons.nth(index).click();
//     await this.page.waitForLoadState('networkidle');
//   }

//   /**
//    * Hacer clic en el botón de eliminar de un template específico
//    */
//   async clickDeleteTemplate(index: number = 0): Promise<void> {
//     const deleteButtons = this.page.locator('app-icon-button[icon="delete"]');
//     await deleteButtons.nth(index).click();
//     await this.page.waitForLoadState('networkidle');
//   }

//   /**
//    * Obtener información de un template específico
//    */
//   async getTemplateInfo(index: number = 0): Promise<{
//     title: string | null;
//     channel: string | null;
//     users: string | null;
//     lastUsed: string | null;
//   }> {
//     const templateCard = this.templateCardsSelector.nth(index);
    
//     const title = await templateCard.locator('[title]').getAttribute('title');
//     const channel = await templateCard.locator('[channel]').getAttribute('channel');
//     const users = await templateCard.locator('[users]').getAttribute('users');
//     const lastUsed = await templateCard.locator('[lastUsed]').getAttribute('lastUsed');
    
//     return { title, channel, users, lastUsed };
//   }

//   /**
//    * Verificar que todos los botones de acción están presentes en un template
//    */
//   async verifyTemplateActionButtons(index: number = 0): Promise<void> {
//     const templateCard = this.templateCardsSelector.nth(index);
    
//     const viewButton = templateCard.locator('app-icon-button[icon="visibility"]');
//     const editButton = templateCard.locator('app-icon-button[icon="edit"]');
//     const copyButton = templateCard.locator('app-icon-button[icon="content_copy"]');
//     const deleteButton = templateCard.locator('app-icon-button[icon="delete"]');
    
//     const viewVisible = await this.isElementVisible(viewButton);
//     const editVisible = await this.isElementVisible(editButton);
//     const copyVisible = await this.isElementVisible(copyButton);
//     const deleteVisible = await this.isElementVisible(deleteButton);
    
//     if (!viewVisible || !editVisible || !copyVisible || !deleteVisible) {
//       throw new Error('Not all action buttons are visible in template card');
//     }
//   }

//   /**
//    * Esperar a que los templates se carguen completamente
//    */
//   async waitForTemplatesLoad(): Promise<void> {
//     // Esperar a que desaparezca el mensaje de carga o aparezcan los templates
//     await this.page.waitForFunction(() => {
//       const loadingMsg = document.querySelector('text=Cargando templates...');
//       const templates = document.querySelectorAll('app-card-template');
//       return !loadingMsg || templates.length > 0;
//     }, { timeout: TEST_CONFIG.TIMEOUTS.LONG });
    
//     await this.page.waitForLoadState('networkidle');
//   }

//   /**
//    * Verificar que la página de templates está en estado inicial
//    */
//   async verifyInitialState(): Promise<void> {
//     await this.verifyPageLoaded();
//     await this.verifyTemplatesGridIsVisible();
    
//     // Verificar que no hay errores
//     if (await this.hasError()) {
//       const errorMsg = await this.getErrorMessage();
//       throw new Error(`Templates page has error: ${errorMsg}`);
//     }
//   }

//   /**
//    * Verificar que la página de templates es accesible
//    */
//   async verifyPageAccessible(): Promise<void> {
//     try {
//       await this.verifyInitialState();
//     } catch (error) {
//       // Si la página no es accesible, podría ser porque la ruta está comentada
//       console.warn('Templates page might not be accessible:', error);
//       throw new Error('Templates page is not accessible - route might be commented out');
//     }
//   }

//   /**
//    * Obtener el estado actual de la página de templates
//    */
//   async getPageState(): Promise<{
//     isLoading: boolean;
//     hasTemplates: boolean;
//     hasError: boolean;
//     templatesCount: number;
//     errorMessage: string | null;
//   }> {
//     return {
//       isLoading: await this.isLoading(),
//       hasTemplates: await this.getTemplatesCount() > 0,
//       hasError: await this.hasError(),
//       templatesCount: await this.getTemplatesCount(),
//       errorMessage: await this.getErrorMessage()
//     };
//   }
// }
