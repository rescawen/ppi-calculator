import { test, expect } from "@playwright/test"
import { brandGroups } from "../src/data/brandGroups"
import { foldableGroups } from "../src/data/foldables"
import otherRatios from "../src/data/devices/otherRatios.json" with { type: "json" }
import { getEstimatedScreenSizes } from "../src/utils/catalog"
import { findFoldable } from "../src/utils/foldables"

const devices = brandGroups.flatMap(({ brand, devices: entries }) => entries.map((entry) => ({ brand, ...entry })))
const foldables = foldableGroups.flatMap((group) => group.devices)

test.describe("Catalog data", () => {
  test("Every device has a plausible pixel density", () => {
    const implausible = devices.filter(({ resolution, diagonal }) => {
      const pixelPerInch = Math.hypot(resolution.horizontal, resolution.vertical) / diagonal
      return !(pixelPerInch > 30 && pixelPerInch < 900)
    })
    expect(implausible).toEqual([])
  })

  test("Brands and entries are unique", () => {
    const brands = brandGroups.map(({ brand }) => brand.toLowerCase())
    expect(new Set(brands).size).toBe(brands.length)
    const keys = devices.map(
      ({ brand, label, resolution, diagonal }) =>
        `${brand} ${label} ${resolution.horizontal}x${resolution.vertical} ${diagonal}`,
    )
    expect(keys.filter((key, index) => keys.indexOf(key) !== index)).toEqual([])
  })

  test("Aspect-ratio presets belong to their group", () => {
    for (const { brand, devices: presets } of otherRatios) {
      const [width, height] = brand.split(":").map(Number)
      if (!width || !height) continue // "Cinema" mixes ratios
      for (const { resolution, label } of presets) {
        const deviation = Math.abs(resolution.horizontal / resolution.vertical / (width / height) - 1)
        expect(deviation, `${brand} ${label}`).toBeLessThan(0.02)
      }
    }
  })

  test("Common desktop resolutions are not mistaken for handhelds", () => {
    for (const [horizontal, vertical] of [
      [1920, 1080],
      [1920, 1200],
      [2560, 1440],
      [2560, 1600],
      [3440, 1440],
      [3840, 2160],
      [5120, 1440],
      [5120, 2880],
      [1366, 768],
      [1440, 900],
      [1680, 1050],
      [1280, 800],
    ]) {
      expect(getEstimatedScreenSizes(horizontal, vertical)[0], `${horizontal}x${vertical}`).toBeGreaterThan(13)
    }
  })
})

test.describe("Foldables", () => {
  test("Labels are unique, states are unique, and the largest panel comes first", () => {
    const labels = foldables.map(({ label }) => label)
    expect(new Set(labels).size).toBe(labels.length)
    for (const { label, panels } of foldables) {
      expect(new Set(panels.map(({ state }) => state)).size, label).toBe(panels.length)
      expect(panels[0].diagonal, label).toBe(Math.max(...panels.map(({ diagonal }) => diagonal)))
    }
  })

  test("A chosen foldable wins over others that share its panel", () => {
    const pixelFold = { resolution: { horizontal: 2076, vertical: 2152 }, diagonal: 8 }
    expect(findFoldable(pixelFold, "Pixel 9 Pro Fold")?.label).toBe("Pixel 9 Pro Fold")
    expect(findFoldable({ resolution: { horizontal: 1920, vertical: 1080 }, diagonal: 24 })).toBeUndefined()
  })

  test("A shared link shows every state, and choosing one recalculates", async ({ page }) => {
    await page.goto("/?horizontal=2670/vertical=1878/diagonal=7.6")
    const view = page.getByRole("region", { name: "iPhone Duo screens" })
    await expect(view.getByRole("button", { name: /Unfolded/ })).toHaveAttribute("aria-pressed", "true")
    await expect(async () => {
      await view.getByRole("button", { name: /Cover/ }).click()
      await expect(page.getByTestId("horizontal-resolution-input")).toHaveValue("1398", { timeout: 500 })
    }).toPass()
    await expect(view.getByRole("button", { name: /Cover/ })).toHaveAttribute("aria-pressed", "true")

    await view.getByRole("button", { name: "Compare its screens" }).click()
    await expect(page.getByTestId("compare-box")).toContainText("iPhone Duo (Unfolded)")
    await expect(page.getByTestId("compare-box")).toContainText("iPhone Duo (Cover)")
  })

  test("The Foldables section groups the screens of each device", async ({ page }) => {
    await page.goto("/?horizontal=1920/vertical=1080/diagonal=24")
    const groups = page.getByRole("region", { name: "Display groups" })
    await expect(async () => {
      await page.getByRole("button", { name: "Foldables", exact: true }).click()
      await expect(groups).toContainText("Mate XT Ultimate", { timeout: 500 })
    }).toPass()
    await groups.getByRole("button", { name: "3184x2232 @ 10.2" }).click()
    await expect(page.getByRole("region", { name: "Mate XT Ultimate screens" })).toContainText("Folded once")
  })
})
