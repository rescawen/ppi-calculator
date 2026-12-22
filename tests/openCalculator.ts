import type { Page } from "@playwright/test"

/** Opens a page and waits for React to hydrate it, so interactions are not lost on server-rendered markup. */
export const openCalculator = async (page: Page, path = "/") => {
  const response = await page.goto(path)
  await page.waitForFunction(() => {
    const input = document.querySelector("#horizontal-resolution-input")
    return input !== null && Object.keys(input).some((key) => key.startsWith("__reactProps"))
  })
  return response
}
