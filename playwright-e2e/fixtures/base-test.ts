import { test as base, Page } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { SidebarPage } from '../pages/sidebar.page';
import { SegmentsPage } from '../pages/segments.page';
import { TEST_CONFIG } from '../config/test.config';

export interface TestFixtures {
  loginPage: LoginPage;
  sidebarPage: SidebarPage;
  segmentsPage: SegmentsPage;
  authenticatedPage: Page;
}

export const test = base.extend<TestFixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },
  
  sidebarPage: async ({ page }, use) => {
    const sidebarPage = new SidebarPage(page);
    await use(sidebarPage);
  },
  
  segmentsPage: async ({ page }, use) => {
    const segmentsPage = new SegmentsPage(page);
    await use(segmentsPage);
  },
  
  authenticatedPage: async ({ page, loginPage, sidebarPage }, use) => {
    try {
      await page.goto(TEST_CONFIG.BASE_URL);
      await page.waitForLoadState("networkidle");
      
      await loginPage.goto();
      await loginPage.performLogin();
      await page.waitForTimeout(3000);
      
      await sidebarPage.navigateToSegmentos();
      
      await use(page);
      
    } catch (error) {
      await page.screenshot({
        path: 'auth-setup-failure.png',
        fullPage: true
      });
      throw error;
    }
  }
});

export { expect } from '@playwright/test';
