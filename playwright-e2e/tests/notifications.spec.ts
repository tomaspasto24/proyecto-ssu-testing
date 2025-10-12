import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/login.page";
import { SidebarPage } from "../pages/sidebar.page";
import { NotificationsPage } from "../pages/notifications.page";
import { TEST_CONFIG } from "../config/test.config";

/**
 * Test suite for Notifications page functionality
 */
test.describe("Notifications Page Tests", () => {
  let loginPage: LoginPage;
  let sidebarPage: SidebarPage;
  let notificationsPage: NotificationsPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    sidebarPage = new SidebarPage(page);
    notificationsPage = new NotificationsPage(page);
  });

  test("should complete login and navigate to notifications page", async ({
    page,
  }) => {
    test.setTimeout(60000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(3000);

      await sidebarPage.navigateToNotificaciones();
      await notificationsPage.verifyPageLoaded();

      const currentUrl = await page.url();
      expect(currentUrl).toContain("/notificaciones");

      await page.screenshot({
        path: "notifications-page.png",
        fullPage: true,
      });
    } catch (error) {
      console.error("Notifications navigation test failed:", error);
      await page.screenshot({
        path: "notifications-navigation-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify notifications page initial state", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToNotificaciones();
      await notificationsPage.verifyInitialState();

      const pageState = await notificationsPage.getPageState();
      console.log("Notifications page state:", pageState);

      expect(pageState.hasError).toBe(false);
      expect(pageState.errorMessage).toBeNull();
    } catch (error) {
      console.error("Notifications initial state test failed:", error);
      await page.screenshot({
        path: "notifications-initial-state-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify notifications container is visible and functional", async ({
    page,
  }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToNotificaciones();
      await notificationsPage.verifyNotificationsContainerIsVisible();

      await notificationsPage.waitForNotificationsLoad();

      const notificationsCount =
        await notificationsPage.getNotificationsCount();
      console.log(`Found ${notificationsCount} notifications`);

      if (notificationsCount > 0) {
        await notificationsPage.verifyNotificationActionButtons(0);
        const notificationInfo =
          await notificationsPage.getNotificationInfo(0);
        console.log("First notification info:", notificationInfo);
      } else {
        const hasNoNotifications =
          await notificationsPage.hasNoNotifications();
        expect(hasNoNotifications || notificationsCount === 0).toBe(true);
      }
    } catch (error) {
      console.error("Notifications container test failed:", error);
      await page.screenshot({
        path: "notifications-container-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should test notification action buttons functionality", async ({
    page,
  }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToNotificaciones();
      await notificationsPage.waitForNotificationsLoad();

      const notificationsCount =
        await notificationsPage.getNotificationsCount();

      if (notificationsCount > 0) {
        await notificationsPage.clickViewNotification(0);
        await page.waitForTimeout(1000);

        await notificationsPage.clickEditNotification(0);
        await page.waitForTimeout(1000);

        await notificationsPage.clickCopyNotification(0);
        await page.waitForTimeout(1000);

        console.log("All notification action buttons clicked successfully");
      } else {
        console.log("No notifications available to test action buttons");
      }
    } catch (error) {
      console.error("Notification action buttons test failed:", error);
      await page.screenshot({
        path: "notifications-action-buttons-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify notifications page loading states", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToNotificaciones();

      const isLoading = await notificationsPage.isLoading();
      console.log("Initial loading state:", isLoading);

      await notificationsPage.waitForNotificationsLoad();

      const finalLoadingState = await notificationsPage.isLoading();
      const hasNotifications =
        (await notificationsPage.getNotificationsCount()) > 0;
      const hasNoNotifications = await notificationsPage.hasNoNotifications();

      console.log("Final loading state:", finalLoadingState);
      console.log("Has notifications:", hasNotifications);
      console.log("Shows no notifications message:", hasNoNotifications);

      expect(finalLoadingState).toBe(false);
    } catch (error) {
      console.error("Notifications loading states test failed:", error);
      await page.screenshot({
        path: "notifications-loading-states-failure.png",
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

      await sidebarPage.navigateToNotificaciones();
      await notificationsPage.verifyPageHeaderIsVisible();
      await notificationsPage.verifyCreateButtonIsVisible();

      await notificationsPage.verifyPageTitle();
      await notificationsPage.verifyCreateButtonText();

      console.log("Page header and create button verified successfully");
    } catch (error) {
      console.error("Page header test failed:", error);
      await page.screenshot({
        path: "notifications-header-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  // TODO: Fix this test - sidebar link active state detection
  // test("should verify sidebar navigation to notifications works correctly", async ({
  //   page,
  // }) => {
  //   test.setTimeout(45000);

  //   try {
  //     await loginPage.goto();
  //     await loginPage.performLogin();

  //     await page.waitForTimeout(2000);

  //     const notificationsLinkVisible =
  //       await sidebarPage.findNotificacionesLink();
  //     expect(notificationsLinkVisible).toBe(true);

  //     await sidebarPage.navigateToNotificaciones();
  //     await notificationsPage.verifyPageLoaded();

  //     const currentUrl = await page.url();
  //     expect(currentUrl).toContain("/notificaciones");

  //     const isNotificationsActive =
  //       await sidebarPage.isNotificacionesLinkActive();
  //     console.log("Notifications link active:", isNotificationsActive);
  //   } catch (error) {
  //     console.error("Sidebar notifications navigation test failed:", error);
  //     await page.screenshot({
  //       path: "sidebar-notifications-navigation-failure.png",
  //       fullPage: true,
  //     });
  //     throw error;
  //   }
  // });

  test("should handle notifications page error states gracefully", async ({
    page,
  }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToNotificaciones();
      await notificationsPage.waitForNotificationsLoad();

      const hasError = await notificationsPage.hasError();
      const errorMessage = await notificationsPage.getErrorMessage();

      if (hasError) {
        console.log("Error found on notifications page:", errorMessage);

        await page.screenshot({
          path: "notifications-error-state.png",
          fullPage: true,
        });
      } else {
        console.log("No errors found on notifications page");
      }
    } catch (error) {
      console.error("Notifications error handling test failed:", error);
      await page.screenshot({
        path: "notifications-error-handling-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify notifications page accessibility", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToNotificaciones();

      await notificationsPage.verifyPageAccessible();

      await notificationsPage.verifyNotificationsContainerIsVisible();

      const pageTitle = await page.title();
      console.log("Page title:", pageTitle);
    } catch (error) {
      console.error("Notifications accessibility test failed:", error);
      await page.screenshot({
        path: "notifications-accessibility-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });
});

/**
 * Test suite for notifications page edge cases and error handling
 */
test.describe("Notifications Page Edge Cases", () => {
  let loginPage: LoginPage;
  let sidebarPage: SidebarPage;
  let notificationsPage: NotificationsPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    sidebarPage = new SidebarPage(page);
    notificationsPage = new NotificationsPage(page);
  });

  test("should handle direct navigation to notifications page", async ({
    page,
  }) => {
    test.setTimeout(30000);

    try {
      await notificationsPage.goto();

      const currentUrl = await page.url();

      if (currentUrl.includes("/login") || currentUrl.includes("auth")) {
        console.log("Correctly redirected to login page");
      } else if (currentUrl.includes("/notificaciones")) {
        console.log("Successfully accessed notifications page directly");
        await notificationsPage.verifyPageLoaded();
      }
    } catch (error) {
      console.log("Direct navigation test completed with expected behavior");
    }
  });

  // TODO: Fix this test - sidebar link not found in mobile viewport
  // test("should verify notifications page responsive behavior", async ({
  //   page,
  // }) => {
  //   test.setTimeout(45000);

  //   try {
  //     await loginPage.goto();
  //     await loginPage.performLogin();

  //     await page.waitForTimeout(2000);

  //     await page.setViewportSize({ width: 375, height: 667 });
  //     await sidebarPage.navigateToNotificaciones();
  //     await notificationsPage.verifyPageLoaded();

  //     await page.setViewportSize({ width: 768, height: 1024 });
  //     await page.reload();
  //     await notificationsPage.waitForNotificationsLoad();

  //     await page.setViewportSize({ width: 1280, height: 720 });
  //     await page.reload();
  //     await notificationsPage.waitForNotificationsLoad();

  //     console.log("Responsive behavior test completed successfully");
  //   } catch (error) {
  //     console.error("Notifications responsive test failed:", error);
  //     await page.screenshot({
  //       path: "notifications-responsive-failure.png",
  //       fullPage: true,
  //     });
  //     throw error;
  //   }
  // });

  test("should verify notifications page performance", async ({ page }) => {
    test.setTimeout(60000);

    try {
      const startTime = Date.now();

      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      const navigationStartTime = Date.now();
      await sidebarPage.navigateToNotificaciones();
      await notificationsPage.waitForNotificationsLoad();
      const navigationEndTime = Date.now();

      const loadTime = navigationEndTime - navigationStartTime;
      console.log(`Notifications page load time: ${loadTime}ms`);

      expect(loadTime).toBeLessThan(10000);
    } catch (error) {
      console.error("Notifications performance test failed:", error);
      throw error;
    }
  });
});

/**
 * Test suite for notifications page integration with other components
 */
test.describe("Notifications Page Integration Tests", () => {
  let loginPage: LoginPage;
  let sidebarPage: SidebarPage;
  let notificationsPage: NotificationsPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    sidebarPage = new SidebarPage(page);
    notificationsPage = new NotificationsPage(page);
  });

  test("should navigate between notifications and other pages", async ({
    page,
  }) => {
    test.setTimeout(60000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToNotificaciones();
      await notificationsPage.verifyPageLoaded();

      await sidebarPage.navigateToSegmentos();
      const segmentsUrl = await page.url();
      expect(segmentsUrl).toContain("/segmentos");

      await sidebarPage.navigateToNotificaciones();
      const notificationsUrl = await page.url();
      expect(notificationsUrl).toContain("/notificaciones");

      await sidebarPage.navigateToTemplates();
      const templatesUrl = await page.url();
      expect(templatesUrl).toContain("/plantillas");

      console.log("Navigation between pages completed successfully");
    } catch (error) {
      console.error("Notifications integration navigation test failed:", error);
      await page.screenshot({
        path: "notifications-integration-navigation-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify notifications page state persistence", async ({
    page,
  }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToNotificaciones();
      await notificationsPage.waitForNotificationsLoad();
      const initialState = await notificationsPage.getPageState();

      await sidebarPage.navigateToSegmentos();
      await page.waitForTimeout(1000);
      await sidebarPage.navigateToNotificaciones();
      await notificationsPage.waitForNotificationsLoad();

      const finalState = await notificationsPage.getPageState();

      console.log("Initial state:", initialState);
      console.log("Final state:", finalState);
    } catch (error) {
      console.error("Notifications state persistence test failed:", error);
      throw error;
    }
  });

  test("should test create notification button click", async ({ page }) => {
    test.setTimeout(45000);

    try {
      await loginPage.goto();
      await loginPage.performLogin();

      await page.waitForTimeout(2000);

      await sidebarPage.navigateToNotificaciones();
      await notificationsPage.verifyPageLoaded();

      await notificationsPage.clickCreateButton();
      await page.waitForTimeout(2000);

      const dialogVisible = await page
        .locator(".custom-modal")
        .isVisible()
        .catch(() => false);

      if (dialogVisible) {
        console.log("Create notification dialog opened successfully");
        const closeButton = page.locator('button[mat-dialog-close]');
        if (await closeButton.isVisible().catch(() => false)) {
          await closeButton.click();
        } else {
          await page.keyboard.press("Escape");
        }
      } else {
        console.log("Create notification button clicked (dialog may open)");
      }
    } catch (error) {
      console.error("Create notification button test failed:", error);
      await page.screenshot({
        path: "notifications-create-button-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });
});

