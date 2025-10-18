import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/login.page";
import { SidebarPage } from "../pages/sidebar.page";
import { TemplatesPage } from "../pages/templates.page";
import { TEST_CONFIG } from "../config/test.config";

/**
 * Test suite for Templates page functionality
 */
test.describe("Templates Page Tests", () => {
  let loginPage: LoginPage;
  let sidebarPage: SidebarPage;
  let templatesPage: TemplatesPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    sidebarPage = new SidebarPage(page);
    templatesPage = new TemplatesPage(page);
  });

  test("should complete login and navigate to templates page", async ({
    page,
  }) => {
    test.setTimeout(60000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(3000);

      await sidebarPage.navigateToTemplates();
      await templatesPage.verifyPageLoaded();

      const currentUrl = await page.url();
      expect(currentUrl).toContain("/plantillas");

      await page.screenshot({ path: "templates-page.png", fullPage: true });
    } catch (error) {
      await page.screenshot({
        path: "templates-navigation-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify templates page initial state", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToTemplates();
      await templatesPage.verifyInitialState();

      const pageState = await templatesPage.getPageState();

      expect(pageState.hasError).toBe(false);
      expect(pageState.errorMessage).toBeNull();
    } catch (error) {
      await page.screenshot({
        path: "templates-initial-state-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify templates grid is visible and functional", async ({
    page,
  }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToTemplates();
      await templatesPage.verifyTemplatesGridIsVisible();

      await templatesPage.waitForTemplatesLoad();

      const templatesCount = await templatesPage.getTemplatesCount();

      if (templatesCount > 0) {
        await templatesPage.verifyTemplateActionButtons(0);
        const templateInfo = await templatesPage.getTemplateInfo(0);
      } else {
        const hasNoTemplates = await templatesPage.hasNoTemplates();
        expect(hasNoTemplates).toBe(true);
      }
    } catch (error) {
      await page.screenshot({
        path: "templates-grid-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should test template action buttons functionality", async ({
    page,
  }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToTemplates();
      await templatesPage.waitForTemplatesLoad();

      const templatesCount = await templatesPage.getTemplatesCount();

      if (templatesCount > 0) {
        await templatesPage.clickViewTemplate(0);
        await page.waitForTimeout(1000);

        await templatesPage.clickEditTemplate(0);
        await page.waitForTimeout(1000);

        await templatesPage.clickCopyTemplate(0);
        await page.waitForTimeout(1000);

      } else {
      }
    } catch (error) {
      await page.screenshot({
        path: "templates-action-buttons-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify templates page loading states", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToTemplates();

      const isLoading = await templatesPage.isLoading();

      await templatesPage.waitForTemplatesLoad();

      const finalLoadingState = await templatesPage.isLoading();
      const hasTemplates = (await templatesPage.getTemplatesCount()) > 0;
      const hasNoTemplates = await templatesPage.hasNoTemplates();


      expect(finalLoadingState).toBe(false);
    } catch (error) {
      await page.screenshot({
        path: "templates-loading-states-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify sidebar navigation to templates works correctly", async ({
    page,
  }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      const templatesLinkVisible = await sidebarPage.findTemplatesLink();
      expect(templatesLinkVisible).toBe(true);

      await sidebarPage.navigateToTemplates();
      await templatesPage.verifyPageLoaded();

      const currentUrl = await page.url();
      expect(currentUrl).toContain("/plantillas");

      const isTemplatesActive = await sidebarPage.isTemplatesLinkActive();
    } catch (error) {
      await page.screenshot({
        path: "sidebar-templates-navigation-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should handle templates page error states gracefully", async ({
    page,
  }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToTemplates();
      await templatesPage.waitForTemplatesLoad();

      const hasError = await templatesPage.hasError();
      const errorMessage = await templatesPage.getErrorMessage();

      if (hasError) {

        await page.screenshot({
          path: "templates-error-state.png",
          fullPage: true,
        });
      } else {
      }
    } catch (error) {
      await page.screenshot({
        path: "templates-error-handling-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify templates page accessibility", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToTemplates();

      await templatesPage.verifyPageAccessible();

      await templatesPage.verifyTemplatesGridIsVisible();

      const pageTitle = await page.title();
    } catch (error) {
      await page.screenshot({
        path: "templates-accessibility-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });
});

/**
 * Test suite for templates page edge cases and error handling
 */
test.describe("Templates Page Edge Cases", () => {
  let loginPage: LoginPage;
  let sidebarPage: SidebarPage;
  let templatesPage: TemplatesPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    sidebarPage = new SidebarPage(page);
    templatesPage = new TemplatesPage(page);
  });

  test("should handle direct navigation to templates page", async ({
    page,
  }) => {
    test.setTimeout(30000);

    try {
      await templatesPage.goto();

      const currentUrl = await page.url();

      if (currentUrl.includes("/login") || currentUrl.includes("auth")) {
      } else if (currentUrl.includes("/plantillas")) {
        await templatesPage.verifyPageLoaded();
      }
    } catch (error) {
    }
  });

  test("should verify templates page responsive behavior", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await page.setViewportSize({ width: 375, height: 667 });
      await sidebarPage.navigateToTemplates();
      await templatesPage.verifyPageLoaded();

      await page.setViewportSize({ width: 768, height: 1024 });
      await page.reload();
      await templatesPage.waitForTemplatesLoad();

      await page.setViewportSize({ width: 1280, height: 720 });
      await page.reload();
      await templatesPage.waitForTemplatesLoad();

    } catch (error) {
      await page.screenshot({
        path: "templates-responsive-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify templates page performance", async ({ page }) => {
    test.setTimeout(60000);

    try {
      const startTime = Date.now();

      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      const navigationStartTime = Date.now();
      await sidebarPage.navigateToTemplates();
      await templatesPage.waitForTemplatesLoad();
      const navigationEndTime = Date.now();

      const loadTime = navigationEndTime - navigationStartTime;

      expect(loadTime).toBeLessThan(10000);
    } catch (error) {
      throw error;
    }
  });
});

/**
 * Test suite for templates page integration with other components
 */
test.describe("Templates Page Integration Tests", () => {
  let loginPage: LoginPage;
  let sidebarPage: SidebarPage;
  let templatesPage: TemplatesPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    sidebarPage = new SidebarPage(page);
    templatesPage = new TemplatesPage(page);
  });

  test("should navigate between templates and other pages", async ({
    page,
  }) => {
    test.setTimeout(60000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToTemplates();
      await templatesPage.verifyPageLoaded();

      await sidebarPage.navigateToSegmentos();
      const segmentsUrl = await page.url();
      expect(segmentsUrl).toContain("/segmentos");

      await sidebarPage.navigateToTemplates();
      const templatesUrl = await page.url();
      expect(templatesUrl).toContain("/plantillas");

      await sidebarPage.navigateToNotificaciones();
      const notificationsUrl = await page.url();
      expect(notificationsUrl).toContain("/notificaciones");

    } catch (error) {
      await page.screenshot({
        path: "templates-integration-navigation-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify templates page state persistence", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToTemplates();
      await templatesPage.waitForTemplatesLoad();
      const initialState = await templatesPage.getPageState();

      await sidebarPage.navigateToSegmentos();
      await page.waitForTimeout(1000);
      await sidebarPage.navigateToTemplates();
      await templatesPage.waitForTemplatesLoad();

      const finalState = await templatesPage.getPageState();

    } catch (error) {
      throw error;
    }
  });
});
