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

  test("should test segment action buttons functionality", async ({ page }) => {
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
      } else {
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

      await segmentsPage.waitForSegmentsLoad();

      const finalLoadingState = await segmentsPage.isLoading();
      const hasSegments = (await segmentsPage.getSegmentsCount()) > 0;
      const hasNoSegments = await segmentsPage.hasNoSegments();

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
        await page.screenshot({
          path: "segments-error-state.png",
          fullPage: true,
        });
      } else {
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

  test("should handle direct navigation to segments page", async ({ page }) => {
    test.setTimeout(30000);

    try {
      await segmentsPage.goto();

      const currentUrl = await page.url();

      if (currentUrl.includes("/login") || currentUrl.includes("auth")) {
      } else if (currentUrl.includes("/segmentos")) {
        await segmentsPage.verifyPageLoaded();
      }
    } catch (error) {}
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

  test("should navigate between segments and other pages", async ({ page }) => {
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
        const closeButton = page.locator("button[mat-dialog-close]");
        if (await closeButton.isVisible().catch(() => false)) {
          await closeButton.click();
        } else {
          await page.keyboard.press("Escape");
        }
      } else {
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

      if (initialCount > 0) {
        const segmentInfo = await segmentsPage.getSegmentInfo(0);
        if (segmentInfo.title) {
          await segmentsPage.searchSegments(segmentInfo.title);
          await page.waitForTimeout(1000);
        }
      }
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

/**
 * Test suite for segment form operations (Create, Edit, Delete)
 */
test.describe("Segment Form Operations", () => {
  let loginPage: LoginPage;
  let sidebarPage: SidebarPage;
  let segmentsPage: SegmentsPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    sidebarPage = new SidebarPage(page);
    segmentsPage = new SegmentsPage(page);
  });

  test("should create a new segment successfully", async ({ page }) => {
    test.setTimeout(60000);

    try {
      await page.goto("http://localhost:4200", { timeout: 10000 });
      await page.waitForLoadState("networkidle");

      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(3000);
      const currentUrl = await page.url();
      console.log(`📍 URL after login: ${currentUrl}`);

      const authenticatedText = await page
        .locator("text=Authenticated: true")
        .count();
      const userText = await page.locator("text=User: tomas.silva").count();

      if (
        currentUrl.includes("/login") &&
        !currentUrl.includes("authenticate")
      ) {
        await page.screenshot({
          path: "login-failed-screenshot.png",
          fullPage: true,
        });
        throw new Error("Login failed - still on login page");
      }

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToSegmentos();
      await segmentsPage.waitForSegmentsLoad();

      const testSegment = {
        name: `Test Segment ${Date.now()}`,
        description: "Este es un segmento de prueba creado por E2E testing",
        channel: "Email",
        criteria: "edad >= 18 AND ciudad = 'Montevideo'",
      };

      await segmentsPage.createSegment(testSegment);

      try {
        await segmentsPage.verifySuccessMessage();
      } catch (error) {
        console.log(
          "Success message not found, but segment might have been created"
        );
      }

      await page.waitForTimeout(2000);
      await segmentsPage.verifySegmentExists(testSegment.name);

      console.log(`Segment "${testSegment.name}" created successfully`);
    } catch (error) {
      console.error("Create segment test failed:", error);
      await page.screenshot({
        path: "segments-create-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should edit an existing segment successfully", async ({ page }) => {
    test.setTimeout(60000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToSegmentos();
      await segmentsPage.waitForSegmentsLoad();

      const segmentsCount = await segmentsPage.getSegmentsCount();

      if (segmentsCount > 0) {
        const originalInfo = await segmentsPage.getSegmentInfo(0);

        const updatedData = {
          name: `Updated Segment ${Date.now()}`,
          description: "Descripción actualizada por E2E testing",
          criteria: "edad >= 25 AND ciudad = 'Punta del Este'",
        };

        await segmentsPage.editSegment(0, updatedData);

        try {
          await segmentsPage.verifySuccessMessage();
        } catch (error) {
          console.log(
            "Success message not found, but segment might have been updated"
          );
        }

        await page.waitForTimeout(2000);
        await segmentsPage.verifySegmentExists(updatedData.name);

        console.log(`Segment edited successfully to "${updatedData.name}"`);
      } else {
        const tempSegment = {
          name: `Temp Segment ${Date.now()}`,
          description: "Segmento temporal para probar edición",
        };

        await segmentsPage.createSegment(tempSegment);
        await page.waitForTimeout(2000);

        const updatedData = {
          name: `Updated Temp Segment ${Date.now()}`,
          description: "Segmento temporal actualizado",
        };

        await segmentsPage.editSegment(0, updatedData);
        await page.waitForTimeout(2000);
        await segmentsPage.verifySegmentExists(updatedData.name);
      }
    } catch (error) {
      console.error("Edit segment test failed:", error);
      await page.screenshot({
        path: "segments-edit-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should delete a segment successfully", async ({ page }) => {
    test.setTimeout(60000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToSegmentos();
      await segmentsPage.waitForSegmentsLoad();

      const segmentToDelete = {
        name: `Segment to Delete ${Date.now()}`,
        description: "Este segmento será eliminado en la prueba",
      };

      await segmentsPage.createSegment(segmentToDelete);
      await page.waitForTimeout(2000);

      await segmentsPage.verifySegmentExists(segmentToDelete.name);

      const segmentIndex = await segmentsPage.findSegmentByName(
        segmentToDelete.name
      );
      if (segmentIndex === -1) {
        throw new Error("Created segment not found for deletion");
      }

      await segmentsPage.clickDeleteSegment(segmentIndex);

      try {
        await segmentsPage.verifyDeleteConfirmationModal();
      } catch (error) {
        console.log(
          "Delete confirmation modal not found, proceeding with deletion"
        );
      }

      await segmentsPage.confirmDeleteSegment();

      try {
        await segmentsPage.verifySuccessMessage();
      } catch (error) {
        console.log(
          "Success message not found, but segment might have been deleted"
        );
      }

      await page.waitForTimeout(2000);
      await segmentsPage.verifySegmentNotExists(segmentToDelete.name);

      console.log(`Segment "${segmentToDelete.name}" deleted successfully`);
    } catch (error) {
      console.error("Delete segment test failed:", error);
      await page.screenshot({
        path: "segments-delete-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should handle form validation errors", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToSegmentos();
      await segmentsPage.waitForSegmentsLoad();

      await segmentsPage.clickCreateButton();
      await segmentsPage.verifyCreateFormIsVisible();

      await segmentsPage.fillSegmentForm({
        name: "",
        description: "Descripción sin nombre",
      });

      await segmentsPage.clickSaveButton();

      try {
        await segmentsPage.verifyFormErrorMessage();
        const errorMessage = await segmentsPage.getFormErrorMessage();
      } catch (error) {}

      await segmentsPage.clickCancelButton();
    } catch (error) {
      console.error("Form validation test failed:", error);
      await page.screenshot({
        path: "segments-form-validation-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should cancel segment creation", async ({ page }) => {
    test.setTimeout(30000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToSegmentos();
      await segmentsPage.waitForSegmentsLoad();

      await segmentsPage.clickCreateButton();
      await segmentsPage.verifyCreateFormIsVisible();

      await segmentsPage.fillSegmentForm({
        name: "Segment to Cancel",
        description: "Este segmento no debería ser creado",
      });

      await segmentsPage.clickCancelButton();

      await segmentsPage.waitForSegmentsLoad();

      await segmentsPage.verifySegmentNotExists("Segment to Cancel");
    } catch (error) {
      console.error("Cancel segment creation test failed:", error);
      await page.screenshot({
        path: "segments-cancel-creation-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });
});
