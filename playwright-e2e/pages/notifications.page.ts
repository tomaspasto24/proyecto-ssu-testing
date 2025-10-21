import { Page, Locator } from "@playwright/test";
import { BasePage } from "./base.page";
import { TEST_CONFIG } from "../config/test.config";
export class NotificationsPage extends BasePage {
  private readonly notificationsContainerSelector: Locator;
  private readonly notificationCardsSelector: Locator;
  private readonly loadingMessageSelector: Locator;
  private readonly noNotificationsMessageSelector: Locator;
  private readonly errorMessageSelector: Locator;
  private readonly createButtonSelector: Locator;
  private readonly pageHeaderSelector: Locator;
  private readonly viewButtonSelector: Locator;
  private readonly editButtonSelector: Locator;
  private readonly copyButtonSelector: Locator;
  private readonly deleteButtonSelector: Locator;
  constructor(page: Page) {
    super(page);
    this.notificationsContainerSelector = page.locator("app-notification-list");
    this.notificationCardsSelector = page.locator("app-card-notification");
    this.loadingMessageSelector = page.getByText("Cargando notificaciones...");
    this.noNotificationsMessageSelector = page.getByText(
      "No hay notificaciones disponibles"
    );
    this.errorMessageSelector = page.locator(".bg-red-100");
    this.createButtonSelector = page.getByRole("button", {
      name: /crear notificación/i,
    });
    this.pageHeaderSelector = page.locator("app-page-header");
    this.viewButtonSelector = page.locator(
      'app-icon-button[icon="visibility"]'
    );
    this.editButtonSelector = page.locator('app-icon-button[icon="edit"]');
    this.copyButtonSelector = page.locator(
      'app-icon-button[icon="content_copy"]'
    );
    this.deleteButtonSelector = page.locator('app-icon-button[icon="delete"]');
  }
  async verifyPageLoaded(): Promise<void> {
    await this.waitForElement(this.notificationsContainerSelector);
  }
  async goto(): Promise<void> {
    await super.goto("/notificaciones");
    await this.verifyPageLoaded();
  }
  async verifyNotificationsContainerIsVisible(): Promise<void> {
    await this.waitForElement(this.notificationsContainerSelector);
    const isVisible = await this.isElementVisible(
      this.notificationsContainerSelector
    );
    if (!isVisible) {
      throw new Error("Notifications container is not visible");
    }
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
      throw new Error("Create notification button is not visible");
    }
  }
  async clickCreateButton(): Promise<void> {
    await this.createButtonSelector.click();
    await this.page.waitForTimeout(1000);
  }
  async getNotificationsCount(): Promise<number> {
    return await this.notificationCardsSelector.count();
  }
  async isLoading(): Promise<boolean> {
    return await this.isElementVisible(this.loadingMessageSelector);
  }
  async hasNoNotifications(): Promise<boolean> {
    return await this.isElementVisible(this.noNotificationsMessageSelector);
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
  async clickViewNotification(index: number = 0): Promise<void> {
    const viewButtons = this.page.locator(
      'app-icon-button[icon="visibility"]'
    );
    await viewButtons.nth(index).click();
    await this.page.waitForLoadState("networkidle");
  }
  async clickEditNotification(index: number = 0): Promise<void> {
    const editButtons = this.page.locator('app-icon-button[icon="edit"]');
    await editButtons.nth(index).click();
    await this.page.waitForLoadState("networkidle");
  }
  async clickCopyNotification(index: number = 0): Promise<void> {
    const copyButtons = this.page.locator(
      'app-icon-button[icon="content_copy"]'
    );
    await copyButtons.nth(index).click();
    await this.page.waitForLoadState("networkidle");
  }
  async clickDeleteNotification(index: number = 0): Promise<void> {
    const deleteButtons = this.page.locator('app-icon-button[icon="delete"]');
    await deleteButtons.nth(index).click();
    await this.page.waitForLoadState("networkidle");
  }
  async getNotificationInfo(index: number = 0): Promise<{
    title: string | null;
    scheduledDate: string | null;
    target: string | null;
    type: string | null;
  }> {
    const notificationCard = this.notificationCardsSelector.nth(index);
    const title = await notificationCard
      .locator("[title]")
      .getAttribute("title");
    const scheduledDate = await notificationCard
      .locator("[scheduleddate]")
      .getAttribute("scheduleddate");
    const target = await notificationCard
      .locator("[target]")
      .getAttribute("target");
    const type = await notificationCard.locator("[type]").getAttribute("type");
    return { title, scheduledDate, target, type };
  }
  async verifyNotificationActionButtons(index: number = 0): Promise<void> {
    const notificationCard = this.notificationCardsSelector.nth(index);
    const viewButton = notificationCard.locator(
      'app-icon-button[icon="visibility"]'
    );
    const editButton = notificationCard.locator('app-icon-button[icon="edit"]');
    const copyButton = notificationCard.locator(
      'app-icon-button[icon="content_copy"]'
    );
    const deleteButton = notificationCard.locator(
      'app-icon-button[icon="delete"]'
    );
    const viewVisible = await this.isElementVisible(viewButton);
    const editVisible = await this.isElementVisible(editButton);
    const copyVisible = await this.isElementVisible(copyButton);
    const deleteVisible = await this.isElementVisible(deleteButton);
    if (!viewVisible || !editVisible || !copyVisible || !deleteVisible) {
      throw new Error(
        "Not all action buttons are visible in notification card"
      );
    }
  }
  async waitForNotificationsLoad(): Promise<void> {
    await this.page.waitForFunction(
      () => {
        const loadingText = Array.from(document.querySelectorAll("p")).find(
          (p) => p.textContent?.includes("Cargando notificaciones...")
        );
        const notifications = document.querySelectorAll("app-card-notification");
        return !loadingText || notifications.length > 0;
      },
      { timeout: TEST_CONFIG.TIMEOUTS.LONG }
    );
    await this.page.waitForLoadState("networkidle");
  }
  async verifyInitialState(): Promise<void> {
    await this.verifyPageLoaded();
    await this.verifyNotificationsContainerIsVisible();
    await this.verifyPageHeaderIsVisible();
    if (await this.hasError()) {
      const errorMsg = await this.getErrorMessage();
      throw new Error(`Notifications page has error: ${errorMsg}`);
    }
  }
  async verifyPageAccessible(): Promise<void> {
    try {
      await this.verifyInitialState();
    } catch (error) {
      throw new Error(
        "Notifications page is not accessible - route might be commented out"
      );
    }
  }
  async getPageState(): Promise<{
    isLoading: boolean;
    hasNotifications: boolean;
    hasError: boolean;
    notificationsCount: number;
    errorMessage: string | null;
  }> {
    return {
      isLoading: await this.isLoading(),
      hasNotifications: (await this.getNotificationsCount()) > 0,
      hasError: await this.hasError(),
      notificationsCount: await this.getNotificationsCount(),
      errorMessage: await this.getErrorMessage(),
    };
  }
  async verifyPageTitle(): Promise<void> {
    const pageTitle = await this.pageHeaderSelector.textContent();
    if (!pageTitle?.includes("Notificaciones")) {
      throw new Error(
        `Expected page title to contain 'Notificaciones', but got: ${pageTitle}`
      );
    }
  }
  async verifyCreateButtonText(): Promise<void> {
    const buttonText = await this.createButtonSelector.textContent();
    if (!buttonText?.includes("Crear Notificación")) {
      throw new Error(
        `Expected button text to contain 'Crear Notificación', but got: ${buttonText}`
      );
    }
  }
}
