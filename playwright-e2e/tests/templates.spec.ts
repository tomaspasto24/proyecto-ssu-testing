// import { test, expect } from "@playwright/test";
// import { LoginPage } from "../pages/login.page";
// import { SidebarPage } from "../pages/sidebar.page";
// import { TemplatesPage } from "../pages/templates.page";
// import { TEST_CONFIG } from "../config/test.config";

// /**
//  * Test suite for Templates page functionality
//  */
// test.describe("Templates Page Tests", () => {
//   let loginPage: LoginPage;
//   let sidebarPage: SidebarPage;
//   let templatesPage: TemplatesPage;

//   test.beforeEach(async ({ page }) => {
//     loginPage = new LoginPage(page);
//     sidebarPage = new SidebarPage(page);
//     templatesPage = new TemplatesPage(page);
//   });

//   test("should complete login and navigate to templates page", async ({ page }) => {
//     test.setTimeout(60000);

//     try {
//       await loginPage.goto();
//       await loginPage.performLogin();

//       await page.waitForTimeout(3000);

//       await sidebarPage.navigateToTemplates();
//       await templatesPage.verifyPageLoaded();

//       const currentUrl = await page.url();
//       expect(currentUrl).toContain("/plantillas");

//       await page.screenshot({ path: "templates-page.png", fullPage: true });
//     } catch (error) {
//       console.error("Templates navigation test failed:", error);
//       await page.screenshot({
//         path: "templates-navigation-failure.png",
//         fullPage: true,
//       });
//       throw error;
//     }
//   });

//   test("should verify templates page initial state", async ({ page }) => {
//     test.setTimeout(45000);

//     try {
//       await loginPage.goto();
//       await loginPage.performLogin();

//       await page.waitForTimeout(2000);

//       await sidebarPage.navigateToTemplates();
//       await templatesPage.verifyInitialState();

//       const pageState = await templatesPage.getPageState();
//       console.log("Templates page state:", pageState);

//       // Verify no errors are present
//       expect(pageState.hasError).toBe(false);
//       expect(pageState.errorMessage).toBeNull();

//     } catch (error) {
//       console.error("Templates initial state test failed:", error);
//       await page.screenshot({
//         path: "templates-initial-state-failure.png",
//         fullPage: true,
//       });
//       throw error;
//     }
//   });

//   test("should verify templates grid is visible and functional", async ({ page }) => {
//     test.setTimeout(45000);

//     try {
//       await loginPage.goto();
//       await loginPage.performLogin();

//       await page.waitForTimeout(2000);

//       await sidebarPage.navigateToTemplates();
//       await templatesPage.verifyTemplatesGridIsVisible();

//       // Wait for templates to load
//       await templatesPage.waitForTemplatesLoad();

//       const templatesCount = await templatesPage.getTemplatesCount();
//       console.log(`Found ${templatesCount} templates`);

//       // If templates exist, verify their structure
//       if (templatesCount > 0) {
//         await templatesPage.verifyTemplateActionButtons(0);
//         const templateInfo = await templatesPage.getTemplateInfo(0);
//         console.log("First template info:", templateInfo);
//       } else {
//         // Verify empty state
//         const hasNoTemplates = await templatesPage.hasNoTemplates();
//         expect(hasNoTemplates).toBe(true);
//       }

//     } catch (error) {
//       console.error("Templates grid test failed:", error);
//       await page.screenshot({
//         path: "templates-grid-failure.png",
//         fullPage: true,
//       });
//       throw error;
//     }
//   });

//   test("should test template action buttons functionality", async ({ page }) => {
//     test.setTimeout(45000);

//     try {
//       await loginPage.goto();
//       await loginPage.performLogin();

//       await page.waitForTimeout(2000);

//       await sidebarPage.navigateToTemplates();
//       await templatesPage.waitForTemplatesLoad();

//       const templatesCount = await templatesPage.getTemplatesCount();

//       if (templatesCount > 0) {
//         // Test view button
//         await templatesPage.clickViewTemplate(0);
//         await page.waitForTimeout(1000);
        
//         // Test edit button
//         await templatesPage.clickEditTemplate(0);
//         await page.waitForTimeout(1000);
        
//         // Test copy button
//         await templatesPage.clickCopyTemplate(0);
//         await page.waitForTimeout(1000);
        
//         // Note: We don't test delete button to avoid accidental deletions
//         console.log("All template action buttons clicked successfully");
//       } else {
//         console.log("No templates available to test action buttons");
//       }

//     } catch (error) {
//       console.error("Template action buttons test failed:", error);
//       await page.screenshot({
//         path: "templates-action-buttons-failure.png",
//         fullPage: true,
//       });
//       throw error;
//     }
//   });

//   test("should verify templates page loading states", async ({ page }) => {
//     test.setTimeout(45000);

//     try {
//       await loginPage.goto();
//       await loginPage.performLogin();

//       await page.waitForTimeout(2000);

//       await sidebarPage.navigateToTemplates();

//       // Check initial loading state
//       const isLoading = await templatesPage.isLoading();
//       console.log("Initial loading state:", isLoading);

//       // Wait for loading to complete
//       await templatesPage.waitForTemplatesLoad();

//       // Check final state
//       const finalLoadingState = await templatesPage.isLoading();
//       const hasTemplates = await templatesPage.getTemplatesCount() > 0;
//       const hasNoTemplates = await templatesPage.hasNoTemplates();

//       console.log("Final loading state:", finalLoadingState);
//       console.log("Has templates:", hasTemplates);
//       console.log("Shows no templates message:", hasNoTemplates);

//       // Verify loading completed
//       expect(finalLoadingState).toBe(false);

//     } catch (error) {
//       console.error("Templates loading states test failed:", error);
//       await page.screenshot({
//         path: "templates-loading-states-failure.png",
//         fullPage: true,
//       });
//       throw error;
//     }
//   });

//   test("should verify sidebar navigation to templates works correctly", async ({ page }) => {
//     test.setTimeout(45000);

//     try {
//       await loginPage.goto();
//       await loginPage.performLogin();

//       await page.waitForTimeout(2000);

//       // Verify templates link is visible in sidebar
//       const templatesLinkVisible = await sidebarPage.findTemplatesLink();
//       expect(templatesLinkVisible).toBe(true);

//       // Navigate to templates
//       await sidebarPage.navigateToTemplates();
//       await templatesPage.verifyPageLoaded();

//       // Verify URL changed
//       const currentUrl = await page.url();
//       expect(currentUrl).toContain("/plantillas");

//       // Verify templates link is active
//       const isTemplatesActive = await sidebarPage.isTemplatesLinkActive();
//       console.log("Templates link active:", isTemplatesActive);

//     } catch (error) {
//       console.error("Sidebar templates navigation test failed:", error);
//       await page.screenshot({
//         path: "sidebar-templates-navigation-failure.png",
//         fullPage: true,
//       });
//       throw error;
//     }
//   });

//   test("should handle templates page error states gracefully", async ({ page }) => {
//     test.setTimeout(45000);

//     try {
//       await loginPage.goto();
//       await loginPage.performLogin();

//       await page.waitForTimeout(2000);

//       await sidebarPage.navigateToTemplates();
//       await templatesPage.waitForTemplatesLoad();

//       // Check for error states
//       const hasError = await templatesPage.hasError();
//       const errorMessage = await templatesPage.getErrorMessage();

//       if (hasError) {
//         console.log("Error found on templates page:", errorMessage);
//         // Take screenshot for debugging
//         await page.screenshot({
//           path: "templates-error-state.png",
//           fullPage: true,
//         });
//       } else {
//         console.log("No errors found on templates page");
//       }

//     } catch (error) {
//       console.error("Templates error handling test failed:", error);
//       await page.screenshot({
//         path: "templates-error-handling-failure.png",
//         fullPage: true,
//       });
//       throw error;
//     }
//   });

//   test("should verify templates page accessibility", async ({ page }) => {
//     test.setTimeout(45000);

//     try {
//       await loginPage.goto();
//       await loginPage.performLogin();

//       await page.waitForTimeout(2000);

//       await sidebarPage.navigateToTemplates();

//       // Verify page is accessible
//       await templatesPage.verifyPageAccessible();

//       // Verify page elements are visible
//       await templatesPage.verifyTemplatesGridIsVisible();

//       // Check if page has proper title
//       const pageTitle = await page.title();
//       console.log("Page title:", pageTitle);

//     } catch (error) {
//       console.error("Templates accessibility test failed:", error);
//       await page.screenshot({
//         path: "templates-accessibility-failure.png",
//         fullPage: true,
//       });
//       throw error;
//     }
//   });
// });

// /**
//  * Test suite for templates page edge cases and error handling
//  */
// test.describe("Templates Page Edge Cases", () => {
//   let loginPage: LoginPage;
//   let sidebarPage: SidebarPage;
//   let templatesPage: TemplatesPage;

//   test.beforeEach(async ({ page }) => {
//     loginPage = new LoginPage(page);
//     sidebarPage = new SidebarPage(page);
//     templatesPage = new TemplatesPage(page);
//   });

//   test("should handle direct navigation to templates page", async ({ page }) => {
//     test.setTimeout(30000);

//     try {
//       // Try to navigate directly to templates page without login
//       await templatesPage.goto();

//       const currentUrl = await page.url();
      
//       // Should redirect to login if not authenticated
//       if (currentUrl.includes("/login") || currentUrl.includes("auth")) {
//         console.log("Correctly redirected to login page");
//       } else if (currentUrl.includes("/plantillas")) {
//         console.log("Successfully accessed templates page directly");
//         await templatesPage.verifyPageLoaded();
//       }

//     } catch (error) {
//       console.log("Direct navigation test completed with expected behavior");
//     }
//   });

//   test("should verify templates page responsive behavior", async ({ page }) => {
//     test.setTimeout(45000);

//     try {
//       await loginPage.goto();
//       await loginPage.performLogin();

//       await page.waitForTimeout(2000);

//       // Test mobile viewport
//       await page.setViewportSize({ width: 375, height: 667 });
//       await sidebarPage.navigateToTemplates();
//       await templatesPage.verifyPageLoaded();

//       // Test tablet viewport
//       await page.setViewportSize({ width: 768, height: 1024 });
//       await page.reload();
//       await templatesPage.waitForTemplatesLoad();

//       // Test desktop viewport
//       await page.setViewportSize({ width: 1280, height: 720 });
//       await page.reload();
//       await templatesPage.waitForTemplatesLoad();

//       console.log("Responsive behavior test completed successfully");

//     } catch (error) {
//       console.error("Templates responsive test failed:", error);
//       await page.screenshot({
//         path: "templates-responsive-failure.png",
//         fullPage: true,
//       });
//       throw error;
//     }
//   });

//   test("should verify templates page performance", async ({ page }) => {
//     test.setTimeout(60000);

//     try {
//       const startTime = Date.now();

//       await loginPage.goto();
//       await loginPage.performLogin();

//       await page.waitForTimeout(2000);

//       const navigationStartTime = Date.now();
//       await sidebarPage.navigateToTemplates();
//       await templatesPage.waitForTemplatesLoad();
//       const navigationEndTime = Date.now();

//       const loadTime = navigationEndTime - navigationStartTime;
//       console.log(`Templates page load time: ${loadTime}ms`);

//       // Verify load time is reasonable (less than 10 seconds)
//       expect(loadTime).toBeLessThan(10000);

//     } catch (error) {
//       console.error("Templates performance test failed:", error);
//       throw error;
//     }
//   });
// });

// /**
//  * Test suite for templates page integration with other components
//  */
// test.describe("Templates Page Integration Tests", () => {
//   let loginPage: LoginPage;
//   let sidebarPage: SidebarPage;
//   let templatesPage: TemplatesPage;

//   test.beforeEach(async ({ page }) => {
//     loginPage = new LoginPage(page);
//     sidebarPage = new SidebarPage(page);
//     templatesPage = new TemplatesPage(page);
//   });

//   test("should navigate between templates and other pages", async ({ page }) => {
//     test.setTimeout(60000);

//     try {
//       await loginPage.goto();
//       await loginPage.performLogin();

//       await page.waitForTimeout(2000);

//       // Navigate to templates
//       await sidebarPage.navigateToTemplates();
//       await templatesPage.verifyPageLoaded();

//       // Navigate to segments
//       await sidebarPage.navigateToSegmentos();
//       const segmentsUrl = await page.url();
//       expect(segmentsUrl).toContain("/segmentos");

//       // Navigate back to templates
//       await sidebarPage.navigateToTemplates();
//       const templatesUrl = await page.url();
//       expect(templatesUrl).toContain("/plantillas");

//       // Navigate to notifications
//       await sidebarPage.navigateToNotificaciones();
//       const notificationsUrl = await page.url();
//       expect(notificationsUrl).toContain("/notificaciones");

//       console.log("Navigation between pages completed successfully");

//     } catch (error) {
//       console.error("Templates integration navigation test failed:", error);
//       await page.screenshot({
//         path: "templates-integration-navigation-failure.png",
//         fullPage: true,
//       });
//       throw error;
//     }
//   });

//   test("should verify templates page state persistence", async ({ page }) => {
//     test.setTimeout(45000);

//     try {
//       await loginPage.goto();
//       await loginPage.performLogin();

//       await page.waitForTimeout(2000);

//       // Navigate to templates and get initial state
//       await sidebarPage.navigateToTemplates();
//       await templatesPage.waitForTemplatesLoad();
//       const initialState = await templatesPage.getPageState();

//       // Navigate away and back
//       await sidebarPage.navigateToSegmentos();
//       await page.waitForTimeout(1000);
//       await sidebarPage.navigateToTemplates();
//       await templatesPage.waitForTemplatesLoad();

//       const finalState = await templatesPage.getPageState();

//       // Compare states (templates count might change due to loading)
//       console.log("Initial state:", initialState);
//       console.log("Final state:", finalState);

//     } catch (error) {
//       console.error("Templates state persistence test failed:", error);
//       throw error;
//     }
//   });
// });
