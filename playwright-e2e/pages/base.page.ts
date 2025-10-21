import { Page, Locator, expect } from '@playwright/test';
import { TEST_CONFIG } from '../config/test.config';
export abstract class BasePage {
  protected page: Page;
  constructor(page: Page) {
    this.page = page;
  }
  async goto(url: string): Promise<void> {
    await this.page.goto(url);
    await this.page.waitForLoadState('networkidle');
  }
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForLoadState('networkidle');
  }
  async getTitle(): Promise<string> {
    return await this.page.title();
  }
  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }
  async waitForElement(locator: Locator, timeout: number = TEST_CONFIG.TIMEOUTS.MEDIUM): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
  }
  async waitForElementToBeHidden(locator: Locator, timeout: number = TEST_CONFIG.TIMEOUTS.MEDIUM): Promise<void> {
    await locator.waitFor({ state: 'hidden', timeout });
  }
  async isElementVisible(locator: Locator): Promise<boolean> {
    try {
      await locator.waitFor({ state: 'visible', timeout: 1000 });
      return true;
    } catch {
      return false;
    }
  }
  async takeScreenshot(name: string): Promise<void> {
    await this.page.screenshot({ path: `screenshots/${name}.png`, fullPage: true });
  }
  async scrollToElement(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
  }
  async waitForNavigation(): Promise<void> {
    await this.page.waitForURL('**', { timeout: TEST_CONFIG.TIMEOUTS.LONG });
  }
  abstract verifyPageLoaded(): Promise<void>;
}
