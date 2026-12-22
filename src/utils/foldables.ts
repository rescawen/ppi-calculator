import { brandGroups } from "../data/brandGroups"
import { foldableGroups, isSamePanel, type Display, type Foldable } from "../data/foldables"

const allFoldables = foldableGroups.flatMap(({ devices }) => devices)

const toKey = ({ resolution, diagonal }: Display) => `${resolution.horizontal}x${resolution.vertical}-${diagonal}`

const conventionalDisplays = new Set(
  brandGroups.flatMap(({ devices }) => devices.filter(({ foldable }) => !foldable).map(toKey)),
)

/**
 * Finds the foldable one of whose panels is the given display. Matching on the values, not on what was clicked,
 * is what makes shared links and typed values work.
 *
 * Several devices can share a panel, so the one the user picked wins. Without a pick, a panel that conventional
 * devices also use says nothing about foldables and matches none.
 */
export const findFoldable = (display: Display, preferredLabel?: string): Foldable | undefined => {
  const matches = allFoldables.filter(({ panels }) => panels.some((panel) => isSamePanel(panel, display)))
  const preferred = matches.find(({ label }) => label === preferredLabel)

  return preferred ?? (conventionalDisplays.has(toKey(display)) ? undefined : matches[0])
}
