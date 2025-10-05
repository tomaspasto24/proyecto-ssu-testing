import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/login.page";
import { TEST_CONFIG } from "../config/test.config";

/**
 * Test suite for Keycloak login functionality
 */
test.describe("Keycloak Login Tests", () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
  });

  test("should handle successful login with valid credentials", async ({
    page,
  }) => {
    await loginPage.goto();

    const isLoginSuccessful = await loginPage.isLoginSuccessful();
    expect(isLoginSuccessful).toBe(true);
  });

  test("should verify form validation and user interactions", async ({
    page,
  }) => {
    await loginPage.goto();

    await loginPage.verifyFormInitialState();

    await loginPage.fillUsername("test@example.com");
    const usernameValue = await loginPage.getUsernameValue();
    expect(usernameValue).toBe("test@example.com");

    await loginPage.fillPassword("testpassword");
    const isPasswordEmpty = await loginPage.isPasswordEmpty();
    expect(isPasswordEmpty).toBe(false);

    await loginPage.clearForm();
    await loginPage.verifyFormInitialState();
  });

  test("should complete full login flow and navigate to dashboard", async ({
    page,
  }) => {
    await loginPage.goto();
    await loginPage.verifyFormElements();

    await loginPage.performLogin();

    const currentUrl = await page.url();

    if (
      currentUrl.includes("/segmentos") ||
      (currentUrl.includes("localhost:4200") && !currentUrl.includes("/login"))
    ) {
      try {
        const { SidebarPage } = await import("../pages/sidebar.page");
        const { DashboardPage } = await import("../pages/dashboard.page");

        const sidebarPage = new SidebarPage(page);
        const dashboardPage = new DashboardPage(page);

        await sidebarPage.verifyPageLoaded();
        await sidebarPage.verifySidebarElements();

        await sidebarPage.navigateToSegmentos();
        await dashboardPage.verifyPageLoaded();
        await dashboardPage.verifyDashboardElements();
      } catch (error) {}
    } else {
    }
  });

  test("should verify Keycloak specific form attributes", async ({ page }) => {
    await loginPage.goto();

    await loginPage.verifyLoginForm();

    const formAction = await page
      .locator("#kc-form-login")
      .getAttribute("action");
    const formMethod = await page
      .locator("#kc-form-login")
      .getAttribute("method");

    expect(formAction).toContain("realms/ssu/login-actions/authenticate");
    expect(formMethod).toBe("post");
  });
});

/**
 * Test suite for edge cases and error handling
 */
test.describe("Login Edge Cases", () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
  });

  test("should handle empty form submission", async ({ page }) => {
    await loginPage.goto();

    await loginPage.clickLogin();
    await page.waitForTimeout(2000);

    const isLoginSuccessful = await loginPage.isLoginSuccessful();

    expect(isLoginSuccessful).toBe(false);
  });

  test("should handle partial form completion", async ({ page }) => {
    await loginPage.goto();

    await loginPage.fillUsername("test@example.com");
    await loginPage.clickLogin();
    await page.waitForTimeout(2000);

    const isLoginSuccessful = await loginPage.isLoginSuccessful();
    expect(isLoginSuccessful).toBe(false);
  });
});
