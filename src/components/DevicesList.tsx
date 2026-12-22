import { useContext, type ReactNode } from "react"
import { DevicesListContext } from "./devicesListContext"
import { createDisplayDataState } from "../reducers/displayDataReducer"
import { borderClasses } from "../utils/utils"

export type CatalogEntry = {
  resolution: { horizontal: number; vertical: number }
  diagonal: number
  label: string
  /** Label of the foldable this panel belongs to */
  foldable?: string
}
export type CatalogGroup = { brand: string; devices: CatalogEntry[] }
type DevicesListProps = { deviceList: CatalogGroup[] }

export const getResolutionKey = ({ horizontal, vertical }: CatalogEntry["resolution"]) => `${horizontal}x${vertical}`

const getItemKey = ({ resolution, diagonal, label }: CatalogEntry) =>
  `${getResolutionKey(resolution)}-${diagonal}-${label}`

export function CatalogEntryLink({
  entry,
  showDiagonal = true,
  displayLabel = entry.label,
}: {
  entry: CatalogEntry
  showDiagonal?: boolean
  displayLabel?: string
}) {
  const { dispatch, animatingItems, setAnimatingItems, onCompareSelection } = useContext(DevicesListContext)
  const {
    resolution: { horizontal, vertical },
    diagonal,
    label,
  } = entry
  const itemKey = getItemKey(entry)

  return (
    <div className={animatingItems[itemKey] ? "animate-text-fade-out" : ""}>
      <button
        type="button"
        className={`cursor-pointer border-0 bg-transparent p-0 text-blue-600 underline hover:text-blue-400 ${
          animatingItems[itemKey] ? "animate-bg-fade-out" : ""
        }`}
        onClick={() => {
          dispatch({ type: "SET_ALL", payload: { resolution: { horizontal, vertical }, diagonal } })
          onCompareSelection({
            ...createDisplayDataState(horizontal, vertical, diagonal),
            label,
            foldable: entry.foldable,
          })
          setAnimatingItems((previousItems) => ({ ...previousItems, [itemKey]: true }))
          setTimeout(() => {
            setAnimatingItems((previousItems) => ({ ...previousItems, [itemKey]: false }))
          }, 700)
        }}
      >
        {`${horizontal}x${vertical}${showDiagonal ? ` @ ${diagonal}` : ""}`}
      </button>
      {displayLabel ? <>&nbsp;{displayLabel}</> : null}
    </div>
  )
}

export function CatalogGroupBox({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div
      className={`relative mx-1 mt-3.5 inline-block w-[calc(100%-0.5rem)] break-inside-avoid px-2 pt-3 pb-2 ${borderClasses}`}
    >
      <div className="absolute -top-3.5 left-1/4 -translate-x-1/2 transform bg-white px-1 whitespace-nowrap">
        {title}
      </div>
      {children}
    </div>
  )
}

export function DevicesList({ deviceList }: DevicesListProps) {
  return (
    <>
      {deviceList.map((devices) => (
        <CatalogGroupBox key={devices.brand} title={devices.brand}>
          {devices.devices.map((entry) => (
            <CatalogEntryLink key={getItemKey(entry)} entry={entry} />
          ))}
        </CatalogGroupBox>
      ))}
    </>
  )
}

export default DevicesList
