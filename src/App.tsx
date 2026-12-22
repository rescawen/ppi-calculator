"use client"

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react"
import Inputs from "./components/Inputs"
import ResolutionBlocks from "./components/ResolutionBlocks"
import FoldableView from "./components/FoldableView"
import { findFoldable } from "./utils/foldables"
import Header from "./components/Header"
import CompareBox, { getCompareKey, type CompareHistoryItem } from "./components/CompareBox"
import {
  displayDataReducer,
  DisplayDataState,
  getEstimatedScreenSizes,
  initialDisplayDataState,
} from "./reducers/displayDataReducer"

import { detectCurrentDisplay } from "./utils/displayDetector"

const writeDisplayParamsToUrl = (displayData: DisplayDataState) => {
  const params = `horizontal=${displayData.resolution.horizontal ?? 0}/vertical=${displayData.resolution.vertical ?? 0}/diagonal=${displayData.diagonal ?? 0}`
  window.history.replaceState(null, "", `?${params}`)
}

function Calculator({ initialDisplayData }: { initialDisplayData: DisplayDataState }) {
  const [displayData, dispatch] = useReducer(displayDataReducer, initialDisplayData)
  const [defaultDisplayData, setDefaultDisplayData] = useState<DisplayDataState>(initialDisplayData)
  const [compareHistory, setCompareHistory] = useState<CompareHistoryItem[]>([])
  const estimatedScreenSizes = useMemo(
    () => getEstimatedScreenSizes(displayData.resolution.horizontal ?? 0, displayData.resolution.vertical ?? 0),
    [displayData.resolution.horizontal, displayData.resolution.vertical],
  )

  // Auto-detect current display on mount if no URL parameters were provided
  useEffect(() => {
    const hasUrlParams = typeof window !== "undefined" && Boolean(window.location.search)
    if (!hasUrlParams) {
      detectCurrentDisplay({ requestPermission: false }).then((detected) => {
        if (detected) {
          const newDisplayState = {
            resolution: { horizontal: detected.horizontal, vertical: detected.vertical },
            diagonal: detected.diagonal,
          }
          dispatch({
            type: "SET_ALL",
            payload: newDisplayState,
          })
          setDefaultDisplayData(displayDataReducer(initialDisplayData, { type: "SET_ALL", payload: newDisplayState }))
        }
      })
    }
  }, [initialDisplayData])

  const [preferredFoldable, setPreferredFoldable] = useState<string>()
  const foldable = findFoldable(displayData, preferredFoldable)

  const handleCompareSelection = useCallback((item: CompareHistoryItem) => {
    setPreferredFoldable(item.foldable)
    setCompareHistory((previousHistory) => {
      const itemKey = getCompareKey(item)
      const dedupedHistory = previousHistory.filter((historyItem) => getCompareKey(historyItem) !== itemKey)

      return [item, ...dedupedHistory].slice(0, 4)
    })
  }, [])

  const handleCompareRemoval = useCallback((item: CompareHistoryItem) => {
    setCompareHistory((previousHistory) =>
      previousHistory.filter((historyItem) => getCompareKey(historyItem) !== getCompareKey(item)),
    )
  }, [])

  const isMountedRef = useRef(false)

  // Sync internal state to URL whenever displayData changes
  useEffect(() => {
    if (isMountedRef.current) {
      writeDisplayParamsToUrl(displayData)
    } else {
      isMountedRef.current = true
    }
  }, [displayData])

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-6 xl:flex-nowrap">
        <div>
          <Header
            dispatch={dispatch}
            defaultDisplayData={defaultDisplayData}
            onAddToCompare={
              displayData.pixelPerInch > 0
                ? () => handleCompareSelection({ ...displayData, label: "Custom", foldable: foldable?.label })
                : undefined
            }
          />
          <Inputs displayData={displayData} dispatch={dispatch} estimatedScreenSizes={estimatedScreenSizes} />
          {foldable && (
            <FoldableView
              foldable={foldable}
              displayData={displayData}
              dispatch={dispatch}
              onCompareSelection={handleCompareSelection}
            />
          )}
        </div>
        <CompareBox compareHistory={compareHistory} onRemove={handleCompareRemoval} />
      </div>
      <ResolutionBlocks dispatch={dispatch} onCompareSelection={handleCompareSelection} />
    </>
  )
}

function App({ initialDisplayData = initialDisplayDataState }: { initialDisplayData?: DisplayDataState }) {
  return <Calculator initialDisplayData={initialDisplayData} />
}

export default App
