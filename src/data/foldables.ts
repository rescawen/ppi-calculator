import foldableData from "./devices/foldables.json" with { type: "json" }

export type FoldableForm = "book" | "flip" | "trifold" | "laptop" | "dual-screen" | "rollable"

export type FoldablePanel = {
  /** Physical state in which this panel is used, e.g. "Unfolded" or "Cover" */
  state: string
  resolution: { horizontal: number; vertical: number }
  diagonal: number
  /** Number of creases (or hinge gaps) crossing the panel */
  folds?: number
  /** Direction the creases run in */
  axis?: "vertical" | "horizontal"
}

export type Foldable = {
  label: string
  year: number
  form: FoldableForm
  panels: FoldablePanel[]
}

export type FoldableGroup = { brand: string; devices: Foldable[] }

export const foldableGroups = foldableData as FoldableGroup[]

export const foldableFormNames: Record<FoldableForm, string> = {
  book: "Book-style foldable",
  flip: "Flip phone",
  trifold: "Tri-fold",
  laptop: "Foldable laptop",
  "dual-screen": "Dual-screen",
  rollable: "Rollable",
}

/** A panel as a regular catalog entry; `foldable` links it back to its device. */
export const toPanelEntry = (device: Foldable, { state, resolution, diagonal }: FoldablePanel) => ({
  resolution,
  diagonal,
  label: `${device.label} (${state})`,
  foldable: device.label,
})

export type Display = { resolution: { horizontal: number | null; vertical: number | null }; diagonal: number | null }

export const isSamePanel = (panel: FoldablePanel, { resolution, diagonal }: Display) =>
  panel.resolution.horizontal === resolution.horizontal &&
  panel.resolution.vertical === resolution.vertical &&
  panel.diagonal === diagonal
