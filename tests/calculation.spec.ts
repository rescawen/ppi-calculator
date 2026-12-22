import { test, expect } from "@playwright/test"
import { openCalculator } from "./openCalculator"

test.describe("Empty or zero value calculates correctly", () => {
  test.beforeEach("Placeholder", async ({ page }) => {
    await openCalculator(page)
  })

  test("Calculate manually filling horizontal in", async ({ page }) => {
    const inputsContainer = page.getByTestId("inputs-container")
    await expect(inputsContainer).toBeVisible()

    const horizontalResolutionInput = inputsContainer.getByTestId("horizontal-resolution-input")

    await horizontalResolutionInput.fill("0")
    await expect(horizontalResolutionInput).toHaveValue("0")
  })

  test("Delete default value until input is empty", async ({ page }) => {
    const inputsContainer = page.getByTestId("inputs-container")
    await expect(inputsContainer).toBeVisible()

    const horizontalResolutionInput = inputsContainer.getByTestId("horizontal-resolution-input")

    const horizontalResolutionInputValue = await horizontalResolutionInput.inputValue()

    for (let toBeDeletedChars = horizontalResolutionInputValue.length; toBeDeletedChars > 0; toBeDeletedChars--) {
      // oxlint-disable-next-line no-await-in-loop -- key presses must be sequential
      await horizontalResolutionInput.press("Backspace")
    }
  })

  test.afterEach("Check that ppi is zero", async ({ page }) => {
    const calculationResults = page.getByTestId("calculation-results")
    await expect(calculationResults).toBeVisible()

    const widthDimension = calculationResults.getByTestId("width-dimension")
    await expect(widthDimension).toContainText("0cm")

    const areaDimension = calculationResults.getByTestId("area-dimension")
    await expect(areaDimension).toContainText("0cm²")

    const ppiResult = calculationResults.getByTestId("ppi-result")
    await expect(ppiResult).toContainText("0 PPI")
  })
})

test("Clearing every input never shows NaN or Infinity", async ({ page }) => {
  await openCalculator(page, "/?horizontal=1920/vertical=1080/diagonal=24")
  await page.getByTestId("diagonal-input").fill("")
  await expect(page.getByTestId("ppi-result")).toHaveText("0 PPI")
  await page.getByTestId("horizontal-resolution-input").fill("")
  await page.getByTestId("vertical-resolution-input").fill("")
  await expect(page.locator("body")).not.toContainText(/NaN|Infinity/)
})

test("Malformed URL parameters fall back to defaults", async ({ page }) => {
  const response = await openCalculator(page, "/?%")
  expect(response?.status()).toBe(200)
  await expect(page.getByTestId("horizontal-resolution-input")).toBeVisible()
})
