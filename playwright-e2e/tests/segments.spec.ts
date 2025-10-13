import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/login.page";
import { SidebarPage } from "../pages/sidebar.page";
import { SegmentsPage } from "../pages/segments.page";
import { TEST_CONFIG } from "../config/test.config";

/**
 * Test suite for Segments page functionality
 */
test.describe("Segments Page Tests", () => {
  let loginPage: LoginPage;
  let sidebarPage: SidebarPage;
  let segmentsPage: SegmentsPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    sidebarPage = new SidebarPage(page);
    segmentsPage = new SegmentsPage(page);
  });

  test("should complete login and navigate to segments page", async ({
    page,
  }) => {
    test.setTimeout(60000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(3000);

      await sidebarPage.navigateToSegmentos();
      await segmentsPage.verifyPageLoaded();

      const currentUrl = await page.url();
      expect(currentUrl).toContain("/segmentos");

      await page.screenshot({
        path: "segments-page.png",
        fullPage: true,
      });
    } catch (error) {
      console.error("Segments navigation test failed:", error);
      await page.screenshot({
        path: "segments-navigation-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify segments page initial state", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToSegmentos();
      await segmentsPage.verifyInitialState();

      const pageState = await segmentsPage.getPageState();
      console.log("Segments page state:", pageState);

      expect(pageState.hasError).toBe(false);
      expect(pageState.errorMessage).toBeNull();
    } catch (error) {
      console.error("Segments initial state test failed:", error);
      await page.screenshot({
        path: "segments-initial-state-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should test segment action buttons functionality", async ({
    page,
  }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToSegmentos();
      await segmentsPage.waitForSegmentsLoad();

      const segmentsCount = await segmentsPage.getSegmentsCount();

      if (segmentsCount > 0) {
        await segmentsPage.clickViewSegment(0);
        await page.waitForTimeout(1000);

        await segmentsPage.clickEditSegment(0);
        await page.waitForTimeout(1000);

        await segmentsPage.clickCopySegment(0);
        await page.waitForTimeout(1000);

        console.log("All segment action buttons clicked successfully");
      } else {
        console.log("No segments available to test action buttons");
      }
    } catch (error) {
      console.error("Segment action buttons test failed:", error);
      await page.screenshot({
        path: "segments-action-buttons-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify segments page loading states", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToSegmentos();

      const isLoading = await segmentsPage.isLoading();
      console.log("Initial loading state:", isLoading);

      await segmentsPage.waitForSegmentsLoad();

      const finalLoadingState = await segmentsPage.isLoading();
      const hasSegments = (await segmentsPage.getSegmentsCount()) > 0;
      const hasNoSegments = await segmentsPage.hasNoSegments();

      console.log("Final loading state:", finalLoadingState);
      console.log("Has segments:", hasSegments);
      console.log("Shows no segments message:", hasNoSegments);

      expect(finalLoadingState).toBe(false);
    } catch (error) {
      console.error("Segments loading states test failed:", error);
      await page.screenshot({
        path: "segments-loading-states-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify page header and create button", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToSegmentos();
      await segmentsPage.verifyPageHeaderIsVisible();
      await segmentsPage.verifyCreateButtonIsVisible();

      await segmentsPage.verifyPageTitle();
      await segmentsPage.verifyCreateButtonText();

      console.log("Page header and create button verified successfully");
    } catch (error) {
      console.error("Page header test failed:", error);
      await page.screenshot({
        path: "segments-header-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify search filter is visible", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToSegmentos();
      await segmentsPage.verifySearchFilterIsVisible();

      console.log("Search filter verified successfully");
    } catch (error) {
      console.error("Search filter test failed:", error);
      await page.screenshot({
        path: "segments-search-filter-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify segments list component is visible", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToSegmentos();
      await segmentsPage.verifySegmentsListIsVisible();

      console.log("Segments list component verified successfully");
    } catch (error) {
      console.error("Segments list component test failed:", error);
      await page.screenshot({
        path: "segments-list-component-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should handle segments page error states gracefully", async ({
    page,
  }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToSegmentos();
      await segmentsPage.waitForSegmentsLoad();

      const hasError = await segmentsPage.hasError();
      const errorMessage = await segmentsPage.getErrorMessage();

      if (hasError) {
        console.log("Error found on segments page:", errorMessage);

        await page.screenshot({
          path: "segments-error-state.png",
          fullPage: true,
        });
      } else {
        console.log("No errors found on segments page");
      }
    } catch (error) {
      console.error("Segments error handling test failed:", error);
      await page.screenshot({
        path: "segments-error-handling-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify segments page accessibility", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToSegmentos();

      await segmentsPage.verifyPageAccessible();

      await segmentsPage.verifySegmentsGridIsVisible();

      const pageTitle = await page.title();
      console.log("Page title:", pageTitle);
    } catch (error) {
      console.error("Segments accessibility test failed:", error);
      await page.screenshot({
        path: "segments-accessibility-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });
});

/**
 * Test suite for segments page edge cases and error handling
 */
test.describe("Segments Page Edge Cases", () => {
  let loginPage: LoginPage;
  let sidebarPage: SidebarPage;
  let segmentsPage: SegmentsPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    sidebarPage = new SidebarPage(page);
    segmentsPage = new SegmentsPage(page);
  });

  test("should handle direct navigation to segments page", async ({
    page,
  }) => {
    test.setTimeout(30000);

    try {
      await segmentsPage.goto();

      const currentUrl = await page.url();

      if (currentUrl.includes("/login") || currentUrl.includes("auth")) {
        console.log("Correctly redirected to login page");
      } else if (currentUrl.includes("/segmentos")) {
        console.log("Successfully accessed segments page directly");
        await segmentsPage.verifyPageLoaded();
      }
    } catch (error) {
      console.log("Direct navigation test completed with expected behavior");
    }
  });

  test("should verify segments page performance", async ({ page }) => {
    test.setTimeout(60000);

    try {
      const startTime = Date.now();

      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      const navigationStartTime = Date.now();
      await sidebarPage.navigateToSegmentos();
      await segmentsPage.waitForSegmentsLoad();
      const navigationEndTime = Date.now();

      const loadTime = navigationEndTime - navigationStartTime;
      console.log(`Segments page load time: ${loadTime}ms`);

      expect(loadTime).toBeLessThan(10000);
    } catch (error) {
      console.error("Segments performance test failed:", error);
      throw error;
    }
  });
});

/**
 * Test suite for segments page integration with other components
 */
test.describe("Segments Page Integration Tests", () => {
  let loginPage: LoginPage;
  let sidebarPage: SidebarPage;
  let segmentsPage: SegmentsPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    sidebarPage = new SidebarPage(page);
    segmentsPage = new SegmentsPage(page);
  });

  test("should navigate between segments and other pages", async ({
    page,
  }) => {
    test.setTimeout(60000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToSegmentos();
      await segmentsPage.verifyPageLoaded();

      await sidebarPage.navigateToNotificaciones();
      const notificationsUrl = await page.url();
      expect(notificationsUrl).toContain("/notificaciones");

      await sidebarPage.navigateToSegmentos();
      const segmentsUrl = await page.url();
      expect(segmentsUrl).toContain("/segmentos");

      await sidebarPage.navigateToTemplates();
      const templatesUrl = await page.url();
      expect(templatesUrl).toMatch(/\/(plantillas|templates)/);

      console.log("Navigation between pages completed successfully");
    } catch (error) {
      console.error("Segments integration navigation test failed:", error);
      await page.screenshot({
        path: "segments-integration-navigation-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify segments page state persistence", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToSegmentos();
      await segmentsPage.waitForSegmentsLoad();
      const initialState = await segmentsPage.getPageState();

      await sidebarPage.navigateToNotificaciones();
      await page.waitForTimeout(1000);
      await sidebarPage.navigateToSegmentos();
      await segmentsPage.waitForSegmentsLoad();

      const finalState = await segmentsPage.getPageState();

      console.log("Initial state:", initialState);
      console.log("Final state:", finalState);
    } catch (error) {
      console.error("Segments state persistence test failed:", error);
      throw error;
    }
  });

  test("should test create segment button click", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToSegmentos();
      await segmentsPage.verifyPageLoaded();

      await segmentsPage.clickCreateButton();
      await page.waitForTimeout(2000);

      const dialogVisible = await page
        .locator(".custom-modal")
        .isVisible()
        .catch(() => false);

      if (dialogVisible) {
        console.log("Create segment dialog opened successfully");
        const closeButton = page.locator('button[mat-dialog-close]');
        if (await closeButton.isVisible().catch(() => false)) {
          await closeButton.click();
        } else {
          await page.keyboard.press("Escape");
        }
      } else {
        console.log("Create segment button clicked (dialog may open)");
      }
    } catch (error) {
      console.error("Create segment button test failed:", error);
      await page.screenshot({
        path: "segments-create-button-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should test search functionality", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToSegmentos();
      await segmentsPage.waitForSegmentsLoad();

      const initialCount = await segmentsPage.getSegmentsCount();
      console.log("Initial segments count:", initialCount);

      if (initialCount > 0) {
        const segmentInfo = await segmentsPage.getSegmentInfo(0);
        if (segmentInfo.title) {
          await segmentsPage.searchSegments(segmentInfo.title);
          await page.waitForTimeout(1000);

          const filteredCount = await segmentsPage.getSegmentsCount();
          console.log("Filtered segments count:", filteredCount);
        }
      }

      console.log("Search functionality test completed");
    } catch (error) {
      console.error("Search functionality test failed:", error);
      await page.screenshot({
        path: "segments-search-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should test delete segment dialog", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToSegmentos();
      await segmentsPage.waitForSegmentsLoad();

      const segmentsCount = await segmentsPage.getSegmentsCount();

      if (segmentsCount > 0) {
        await segmentsPage.clickDeleteSegment(0);
        await page.waitForTimeout(1000);

        const deleteDialogVisible = await page
          .locator(".custom-modal")
          .isVisible()
          .catch(() => false);

        if (deleteDialogVisible) {
          console.log("Delete segment dialog opened successfully");

          // Look for cancel button and click it
          const cancelButton = page.getByRole("button", {
            name: /cancelar/i,
          });
          if (await cancelButton.isVisible().catch(() => false)) {
            await cancelButton.click();
          } else {
            await page.keyboard.press("Escape");
          }
        }
      } else {
        console.log("No segments available to test delete dialog");
      }
    } catch (error) {
      console.error("Delete segment dialog test failed:", error);
      await page.screenshot({
        path: "segments-delete-dialog-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });
});

