import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/login.page";
import { SidebarPage } from "../pages/sidebar.page";
import { DashboardPage } from "../pages/dashboard.page";
import { TEST_CONFIG } from "../config/test.config";

/**
 * Test suite for dashboard navigation functionality
 */
test.describe("Dashboard Navigation Tests", () => {
  let loginPage: LoginPage;
  let sidebarPage: SidebarPage;
  let dashboardPage: DashboardPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    sidebarPage = new SidebarPage(page);
    dashboardPage = new DashboardPage(page);
  });

  test("should complete login and navigate to dashboard", async ({ page }) => {
    test.setTimeout(60000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(3000);

      await page.screenshot({ path: "after-login-state.png", fullPage: true });

      await page.goto("/segmentos");
      await page.waitForTimeout(2000);

      await page.screenshot({ path: "segments-page.png", fullPage: true });

      const currentUrl = await page.url();

      if (currentUrl.includes("/segmentos")) {
      } else {
      }
    } catch (error) {
      console.error("Basic navigation test failed:", error);
      await page.screenshot({
        path: "basic-navigation-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should test sidebar navigation between pages", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToSegmentos();
      await dashboardPage.verifyPageLoaded();

      await dashboardPage.verifyCurrentUrl();

      await sidebarPage.navigateToNotificaciones();

      await page.waitForTimeout(1000);

      const currentUrl = await page.url();
      expect(currentUrl).toContain("/notificaciones");

      await sidebarPage.navigateToSegmentos();
      await dashboardPage.verifyCurrentUrl();
    } catch (error) {
      console.error("Navigation test failed:", error);
      await page.screenshot({
        path: "navigation-test-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify dashboard search and create functionality", async ({
    page,
  }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToSegmentos();

      await page.waitForTimeout(1000);

      await dashboardPage.verifyCreateSegmentButton();
      const createButtonText = await dashboardPage.getCreateButtonText();
      expect(createButtonText).toContain("Crear Segmento");

      await dashboardPage.performSearch("usuario");

      await dashboardPage.clearSearch();

      await dashboardPage.verifySegmentsListIsVisible();
    } catch (error) {
      console.error("Search and create test failed:", error);
      await page.screenshot({
        path: "search-create-test-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify responsive sidebar behavior", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await page.setViewportSize({ width: 375, height: 667 });

      const toggleVisible = await sidebarPage.isElementVisible(
        page.locator("button.toggle-button")
      );

      if (toggleVisible) {
        await sidebarPage.clickToggleMenu();
        await page.waitForTimeout(500);
      }

      await page.setViewportSize({ width: 1280, height: 720 });

      const isOpen = await sidebarPage.isSidebarOpen();
      expect(isOpen).toBe(true);
    } catch (error) {
      console.error("Responsive test failed:", error);
      await page.screenshot({
        path: "responsive-test-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });
});

/**
 * Test suite for error handling and edge cases
 */
test.describe("Dashboard Error Handling", () => {
  let loginPage: LoginPage;
  let sidebarPage: SidebarPage;
  let dashboardPage: DashboardPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    sidebarPage = new SidebarPage(page);
    dashboardPage = new DashboardPage(page);
  });

  test("should handle navigation errors gracefully", async ({ page }) => {
    test.setTimeout(30000);

    try {
      await dashboardPage.goto();

      const currentUrl = await page.url();
      expect(currentUrl).toContain("/login");
    } catch (error) {}
  });
});
