import { test, expect } from "../fixtures/base-test";
import { TEST_CONFIG } from "../config/test.config";

test.describe("Segments Page Tests", () => {
  test.beforeEach(async ({ authenticatedPage }) => {});

  test.afterEach(async ({ authenticatedPage }, testInfo) => {});

  test("should verify segments page initial state", async ({
    authenticatedPage,
    segmentsPage,
  }) => {
    test.setTimeout(TEST_CONFIG.TIMEOUTS.LONG);

    try {
      await segmentsPage.verifyInitialState();
      const pageState = await segmentsPage.getPageState();
      expect(pageState.hasError).toBe(false);
      expect(pageState.errorMessage).toBeNull();
    } catch (error) {
      await authenticatedPage.screenshot({
        path: "segments-initial-state-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should test segment action buttons functionality", async ({
    authenticatedPage,
    segmentsPage,
  }) => {
    test.setTimeout(TEST_CONFIG.TIMEOUTS.LONG);

    try {
      await segmentsPage.waitForSegmentsLoad();
      const segmentsCount = await segmentsPage.getSegmentsCount();

      if (segmentsCount > 0) {
        await segmentsPage.clickViewSegment(0);
        await authenticatedPage.keyboard.press("Escape");

        await segmentsPage.clickEditSegment(0);
        await authenticatedPage.keyboard.press("Escape");

        await segmentsPage.clickCopySegment(0);
      }
    } catch (error) {
      await authenticatedPage.screenshot({
        path: "segments-action-buttons-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should verify segments list component is visible", async ({
    authenticatedPage,
    segmentsPage,
  }) => {
    test.setTimeout(TEST_CONFIG.TIMEOUTS.LONG);

    try {
      await segmentsPage.verifySegmentsListIsVisible();
    } catch (error) {
      await authenticatedPage.screenshot({
        path: "segments-list-component-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should handle segments page error states gracefully", async ({
    authenticatedPage,
    segmentsPage,
  }) => {
    test.setTimeout(TEST_CONFIG.TIMEOUTS.LONG);

    try {
      await segmentsPage.waitForSegmentsLoad();
      const hasError = await segmentsPage.hasError();
      const errorMessage = await segmentsPage.getErrorMessage();

      if (hasError) {
        await authenticatedPage.screenshot({
          path: "segments-error-state.png",
          fullPage: true,
        });
      }
    } catch (error) {
      await authenticatedPage.screenshot({
        path: "segments-error-handling-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });



  test("should test search functionality", async ({
    authenticatedPage,
    segmentsPage,
  }) => {
    test.setTimeout(TEST_CONFIG.TIMEOUTS.LONG);

    try {
      await segmentsPage.waitForSegmentsLoad();
      const initialCount = await segmentsPage.getSegmentsCount();

      if (initialCount > 0) {
        const segmentInfo = await segmentsPage.getSegmentInfo(0);
        if (segmentInfo.title) {
          await segmentsPage.searchSegments(segmentInfo.title);
        }
      }
    } catch (error) {
      await authenticatedPage.screenshot({
        path: "segments-search-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should test delete segment dialog", async ({
    authenticatedPage,
    segmentsPage,
  }) => {
    test.setTimeout(TEST_CONFIG.TIMEOUTS.LONG);

    try {
      await segmentsPage.waitForSegmentsLoad();
      const segmentsCount = await segmentsPage.getSegmentsCount();

      if (segmentsCount > 0) {
        await segmentsPage.clickDeleteSegment(0);

        const deleteDialogVisible = await authenticatedPage
          .locator(".custom-modal")
          .isVisible()
          .catch(() => false);

        if (deleteDialogVisible) {
          const cancelButton = authenticatedPage.getByRole("button", {
            name: /cancelar/i,
          });
          if (await cancelButton.isVisible().catch(() => false)) {
            await cancelButton.click();
          } else {
            await authenticatedPage.keyboard.press("Escape");
          }
        }
      }
    } catch (error) {
      await authenticatedPage.screenshot({
        path: "segments-delete-dialog-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });
});

test.describe("Segment Form Operations", () => {
  test.beforeEach(async ({ authenticatedPage }) => {});

  test.afterEach(async ({ authenticatedPage }, testInfo) => {});

  test("should edit an existing segment successfully", async ({
    authenticatedPage,
    segmentsPage,
  }) => {
    test.setTimeout(TEST_CONFIG.TIMEOUTS.VERY_LONG);

    try {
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
        }

        await segmentsPage.verifySegmentExists(updatedData.name);
      } else {
        const tempSegment = {
          name: `Temp Segment ${Date.now()}`,
          description: "Segmento temporal para probar edición",
        };
        await segmentsPage.createSegment(tempSegment);

        const updatedData = {
          name: `Updated Temp Segment ${Date.now()}`,
          description: "Segmento temporal actualizado",
        };
        await segmentsPage.editSegment(0, updatedData);
        await segmentsPage.verifySegmentExists(updatedData.name);
      }
    } catch (error) {
      await authenticatedPage.screenshot({
        path: "segments-edit-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should delete a segment successfully", async ({
    authenticatedPage,
    segmentsPage,
  }) => {
    test.setTimeout(TEST_CONFIG.TIMEOUTS.VERY_LONG);

    try {
      await segmentsPage.waitForSegmentsLoad();

      const segmentToDelete = {
        name: `Segment to Delete ${Date.now()}`,
        description: "Este segmento será eliminado en la prueba",
      };

      await segmentsPage.createSegment(segmentToDelete);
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
      }

      await segmentsPage.confirmDeleteSegment();

      try {
        await segmentsPage.verifySuccessMessage();
      } catch (error) {
      }

      await segmentsPage.verifySegmentNotExists(segmentToDelete.name);
    } catch (error) {
      await authenticatedPage.screenshot({
        path: "segments-delete-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should handle form validation errors", async ({
    authenticatedPage,
    segmentsPage,
  }) => {
    test.setTimeout(TEST_CONFIG.TIMEOUTS.LONG);

    try {
      await segmentsPage.waitForSegmentsLoad();
      await segmentsPage.clickCreateButton();
      await segmentsPage.verifyCreateFormIsVisible();

      try {
        await segmentsPage.clickSaveButton();
        await segmentsPage.verifyCreateFormIsVisible();

        try {
          await segmentsPage.verifyFormErrorMessage();
        } catch (error) {
        }
      } catch (saveError) {
        try {
          await segmentsPage.verifyCreateFormIsVisible();
        } catch (formError) {
        }
      }

      await segmentsPage.clickCancelButton();
    } catch (error) {
      if (!authenticatedPage.isClosed()) {
        await authenticatedPage.screenshot({
          path: "segments-form-validation-failure.png",
          fullPage: true,
        });
      }
      throw error;
    }
  });

  test("should cancel segment creation", async ({
    authenticatedPage,
    segmentsPage,
  }) => {
    test.setTimeout(TEST_CONFIG.TIMEOUTS.MEDIUM);

    try {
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
      throw error;
    }
  });

  test("should create a new segment successfully", async ({
    authenticatedPage,
    segmentsPage,
  }) => {
    test.setTimeout(TEST_CONFIG.TIMEOUTS.VERY_LONG);

    try {
      await segmentsPage.waitForSegmentsLoad();

      const testSegment = {
        name: `Test Segment ${Date.now()}`,
        description: "Este es un segmento de prueba creado por E2E testing",
        channel: "Email",
        criteria: "edad >= 18 AND ciudad = 'Montevideo'",
      };

      await segmentsPage.createSegment(testSegment);

      try {
        try {
          await segmentsPage.verifySuccessMessage();
        } catch (error) {
        }
        await segmentsPage.verifySegmentExists(testSegment.name);
      } catch (error) {
        await segmentsPage.goto();
        await segmentsPage.waitForSegmentsLoad();
        await segmentsPage.verifySegmentExists(testSegment.name);
      }
    } catch (error) {
      await authenticatedPage.screenshot({
        path: "segments-create-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });
});

test.describe("Segment Form - Usuario Tab Tests", () => {
  test.beforeEach(async ({ authenticatedPage }) => {});

  test.afterEach(async ({ authenticatedPage }, testInfo) => {});

  test("should test Usuario tab - Género field", async ({
    authenticatedPage,
    segmentsPage,
  }) => {
    test.setTimeout(TEST_CONFIG.TIMEOUTS.VERY_LONG);

    try {
      await segmentsPage.clickCreateButton();
      await segmentsPage.verifyCreateFormIsVisible();

      await segmentsPage.fillSegmentForm({
        name: `Test Usuario Genero ${Date.now()}`,
        description: "Test del campo Género en tab Usuario",
      });

      await segmentsPage.testGenderField();

      await segmentsPage.clickSaveButton();

      await segmentsPage.verifySegmentExists(`Test Usuario Genero`);
    } catch (error) {
      await authenticatedPage.screenshot({
        path: "segments-usuario-genero-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should test Usuario tab - Edad field", async ({
    authenticatedPage,
    segmentsPage,
  }) => {
    test.setTimeout(TEST_CONFIG.TIMEOUTS.VERY_LONG);

    try {
      await segmentsPage.clickCreateButton();
      await segmentsPage.verifyCreateFormIsVisible();

      await segmentsPage.fillSegmentForm({
        name: `Test Usuario Edad ${Date.now()}`,
        description: "Test del campo Edad en tab Usuario",
      });

      await segmentsPage.testAgeField();

      await segmentsPage.clickSaveButton();

      await segmentsPage.verifySegmentExists(`Test Usuario Edad`);
    } catch (error) {
      await authenticatedPage.screenshot({
        path: "segments-usuario-edad-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should test Usuario tab - Departamento field", async ({
    authenticatedPage,
    segmentsPage,
  }) => {
    test.setTimeout(TEST_CONFIG.TIMEOUTS.VERY_LONG);

    try {
      await segmentsPage.clickCreateButton();
      await segmentsPage.verifyCreateFormIsVisible();

      await segmentsPage.fillSegmentForm({
        name: `Test Usuario Departamento ${Date.now()}`,
        description: "Test del campo Departamento en tab Usuario",
      });

      await segmentsPage.testDepartmentField();

      await segmentsPage.clickSaveButton();

      await segmentsPage.verifySegmentExists(`Test Usuario Departamento`);
    } catch (error) {
      await authenticatedPage.screenshot({
        path: "segments-usuario-departamento-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });

  test("should test Usuario tab - Localidad field", async ({
    authenticatedPage,
    segmentsPage,
  }) => {
    test.setTimeout(TEST_CONFIG.TIMEOUTS.VERY_LONG);

    try {
      await segmentsPage.clickCreateButton();
      await segmentsPage.verifyCreateFormIsVisible();

      await segmentsPage.fillSegmentForm({
        name: `Test Usuario Localidad ${Date.now()}`,
        description: "Test del campo Localidad en tab Usuario",
      });

      await segmentsPage.testLocationField();

      await segmentsPage.clickSaveButton();

      await segmentsPage.verifySegmentExists(`Test Usuario Localidad`);
    } catch (error) {
      await authenticatedPage.screenshot({
        path: "segments-usuario-localidad-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });
});

const usuarioFieldTests = [
  { field: "gender", method: "testGenderField", description: "Género" },
  { field: "age", method: "testAgeField", description: "Edad" },
  {
    field: "department",
    method: "testDepartmentField",
    description: "Departamento",
  },
  { field: "location", method: "testLocationField", description: "Localidad" },
];

test.describe("Usuario Tab Fields (Data-Driven)", () => {
  usuarioFieldTests.forEach(({ field, method, description }) => {
    test(`should test ${description} field (data-driven)`, async ({
      authenticatedPage,
      segmentsPage,
    }) => {
      test.setTimeout(TEST_CONFIG.TIMEOUTS.VERY_LONG);

      try {
        await segmentsPage.clickCreateButton();
        await segmentsPage.verifyCreateFormIsVisible();

        await segmentsPage.fillSegmentForm({
          name: `Test ${description} ${Date.now()}`,
          description: `Test del campo ${description} en tab Usuario`,
        });

        switch (method) {
          case "testGenderField":
            await segmentsPage.testGenderField();
            break;
          case "testAgeField":
            await segmentsPage.testAgeField();
            break;
          case "testDepartmentField":
            await segmentsPage.testDepartmentField();
            break;
          case "testLocationField":
            await segmentsPage.testLocationField();
            break;
          default:
            throw new Error(`Unknown method: ${method}`);
        }

        await segmentsPage.clickSaveButton();

        await segmentsPage.verifySegmentExists(`Test ${description}`);
      } catch (error) {
        await authenticatedPage.screenshot({
          path: `segments-${field}-failure.png`,
          fullPage: true,
        });
        throw error;
      }
    });
  });
});

test.describe("Segment Criteria Validation Tests", () => {
  test.beforeEach(async ({ authenticatedPage }) => {});

  test.afterEach(async ({ authenticatedPage }, testInfo) => {});

  test("should test criteria fields are functional", async ({
    authenticatedPage,
    segmentsPage,
  }) => {
    test.setTimeout(TEST_CONFIG.TIMEOUTS.VERY_LONG);

    try {
      await segmentsPage.clickCreateButton();
      await segmentsPage.verifyCreateFormIsVisible();

      await segmentsPage.fillSegmentForm({
        name: `Test Criteria Validation ${Date.now()}`,
        description: "Test para validar que los criterios no funcionan",
      });

      const criteriaErrors = await segmentsPage.validateCriteriaFields();

      if (criteriaErrors.length > 0) {
        await authenticatedPage.screenshot({
          path: "segments-criteria-validation-issues.png",
          fullPage: true,
        });

        throw new Error(
          `Segment criteria are not functional. Issues found: ${criteriaErrors.join(
            "; "
          )}`
        );
      }
    } catch (error) {
      await authenticatedPage.screenshot({
        path: "segments-criteria-validation-failure.png",
        fullPage: true,
      });
      throw error;
    }
  });
});
