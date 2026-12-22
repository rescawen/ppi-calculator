import { test, expect } from "@playwright/test"
import { openCalculator } from "./openCalculator"

test.beforeEach(async ({ page }) => {
  await openCalculator(page, "/?horizontal=1920/vertical=1080/diagonal=24")
})

test("Search filters the whole catalog and applies the chosen device", async ({ page }) => {
  const search = page.getByRole("searchbox", { name: "Search devices and resolutions" })
  await search.fill("samsung 1440 X 3120")
  const groups = page.getByRole("region", { name: "Display groups" })
  await expect(groups.getByRole("button")).toHaveCount(2)
  await groups.getByRole("button", { name: "1440x3120 @ 6.9" }).click()
  await expect(page.getByTestId("ppi-result")).toHaveText("498.01 PPI")

  await search.fill("iphone 17")
  await expect(groups.getByRole("button")).toHaveCount(2)

  await search.fill("no such device")
  await expect(page.getByRole("status")).toContainText("No devices or resolutions match")

  await page.getByRole("button", { name: "Brands", exact: true }).click()
  await expect(search).toHaveValue("")
  await expect(groups).toContainText("Apple")
})

test("Current values can be added to and removed from the comparison", async ({ page }) => {
  await page.getByRole("button", { name: "Compare", exact: true }).click()
  const compareBox = page.getByTestId("compare-box")
  await expect(compareBox).toContainText("91.79")
  await page.getByRole("button", { name: "Remove Custom from comparison" }).click()
  await expect(compareBox).toHaveCount(0)

  await page.getByTestId("diagonal-input").fill("")
  await expect(page.getByRole("button", { name: "Compare", exact: true })).toBeDisabled()
})

test("Info dialog is modal and closes with Escape", async ({ page }) => {
  await page.getByRole("button", { name: "How screen auto-detection works" }).click()
  await expect(page.locator("dialog:modal")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.locator("dialog")).toHaveCount(0)
})
