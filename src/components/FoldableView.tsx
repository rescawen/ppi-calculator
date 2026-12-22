import type { Dispatch } from "react"
import { foldableFormNames, isSamePanel, toPanelEntry, type Foldable, type FoldablePanel } from "../data/foldables"
import { type Action, createDisplayDataState, type DisplayDataState } from "../reducers/displayDataReducer"
import { borderClasses } from "../utils/utils"
import type { CompareHistoryItem } from "./CompareBox"

const MAX_DRAWING_WIDTH = 290
const MAX_DRAWING_HEIGHT = 130

type FoldableViewProps = {
  foldable: Foldable
  displayData: DisplayDataState
  dispatch: Dispatch<Action>
  onCompareSelection: (item: CompareHistoryItem) => void
}

const measure = (panel: FoldablePanel) =>
  createDisplayDataState(panel.resolution.horizontal, panel.resolution.vertical, panel.diagonal)

function Creases({ folds = 0, axis = "vertical" }: Pick<FoldablePanel, "folds" | "axis">) {
  return Array.from({ length: folds }, (_, index) => {
    const position = `${((index + 1) / (folds + 1)) * 100}%`
    return axis === "vertical" ? (
      <span
        key={position}
        className="absolute inset-y-0 border-l border-dashed border-gray-500"
        style={{ left: position }}
      />
    ) : (
      <span
        key={position}
        className="absolute inset-x-0 border-t border-dashed border-gray-500"
        style={{ top: position }}
      />
    )
  })
}

/** Every physical state of a foldable, drawn to one scale. Selecting a state loads it into the calculator. */
export default function FoldableView({ foldable, displayData, dispatch, onCompareSelection }: FoldableViewProps) {
  const states = foldable.panels.map((panel) => ({ panel, display: measure(panel) }))
  const areas = states.map(({ display }) => display.dimensions.width * display.dimensions.height)
  const totalWidth = states.reduce((sum, { display }) => sum + display.dimensions.width, 0)
  const maxHeight = Math.max(...states.map(({ display }) => display.dimensions.height))
  const pixelsPerInch = Math.min(MAX_DRAWING_WIDTH / totalWidth, MAX_DRAWING_HEIGHT / maxHeight)
  const areaGain = Math.max(...areas) / Math.min(...areas)

  return (
    <section
      aria-label={`${foldable.label} screens`}
      className={`${borderClasses} m-2 p-2 md:w-3xl`}
      data-testid="foldable-view"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2>
          <span className="font-semibold">{foldable.label}</span>{" "}
          <span className="text-sm text-gray-600">
            {foldableFormNames[foldable.form]}, {foldable.year}
          </span>
        </h2>
        {states.length > 1 && (
          <button
            type="button"
            className={`${borderClasses} cursor-pointer bg-gray-200 px-1 text-sm hover:text-gray-500`}
            onClick={() => {
              for (const { panel, display } of states.toReversed()) {
                onCompareSelection({ ...display, ...toPanelEntry(foldable, panel) })
              }
            }}
          >
            Compare its screens
          </button>
        )}
      </div>
      <div className="mt-2 flex flex-wrap items-end gap-x-6 gap-y-3">
        {states.map(({ panel, display }) => {
          const isSelected = isSamePanel(panel, displayData)
          return (
            <button
              key={panel.state}
              type="button"
              aria-pressed={isSelected}
              className="group flex cursor-pointer flex-col items-center gap-1 text-sm"
              onClick={() =>
                dispatch({ type: "SET_ALL", payload: { resolution: panel.resolution, diagonal: panel.diagonal } })
              }
            >
              <span
                aria-hidden="true"
                className={`relative rounded border-2 ${
                  isSelected ? "border-rose-700 bg-rose-50" : "border-gray-400 bg-gray-50 group-hover:border-blue-400"
                }`}
                style={{
                  width: display.dimensions.width * pixelsPerInch,
                  height: display.dimensions.height * pixelsPerInch,
                }}
              >
                <Creases folds={panel.folds} axis={panel.axis} />
              </span>
              <span className={isSelected ? "font-semibold" : "text-blue-600 underline"}>{panel.state}</span>
              <span>
                {panel.resolution.horizontal}x{panel.resolution.vertical} @ {panel.diagonal}
              </span>
              <span className="text-gray-600">{Math.round(display.pixelPerInch)} PPI</span>
            </button>
          )
        })}
      </div>
      {areaGain > 1.01 && (
        <p className="mt-2 text-sm">
          Its largest screen has <span className="font-semibold">{areaGain.toFixed(1)}x</span> the area of its smallest.
        </p>
      )}
    </section>
  )
}
