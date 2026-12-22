import { type DisplayDataState, roundToTwoDecimals } from "../reducers/displayDataReducer"

export type CompareHistoryItem = DisplayDataState & {
  label: string
  /** Label of the foldable this panel belongs to */
  foldable?: string
}

export const getCompareKey = ({ resolution, diagonal, label }: CompareHistoryItem) =>
  `${resolution.horizontal}x${resolution.vertical}-${diagonal}-${label}`

type CompareBoxProps = {
  onRemove: (item: CompareHistoryItem) => void
  compareHistory: CompareHistoryItem[]
}

export default function CompareBox({ compareHistory, onRemove }: CompareBoxProps) {
  if (compareHistory.length === 0) {
    return null
  }

  const compareSlots = Array.from({ length: 4 }, (_, index) => compareHistory[index])
  const rows = [
    { label: "Horizontal", getValue: (item: CompareHistoryItem) => item.resolution.horizontal },
    { label: "Vertical", getValue: (item: CompareHistoryItem) => item.resolution.vertical },
    { label: "Diagonal", getValue: (item: CompareHistoryItem) => item.diagonal },
    {
      label: "Size (cm)",
      getValue: ({ dimensions }: CompareHistoryItem) =>
        `${(dimensions.width * 2.54).toFixed(1)} x ${(dimensions.height * 2.54).toFixed(1)}`,
    },
    { label: "PPI", getValue: (item: CompareHistoryItem) => roundToTwoDecimals(item.pixelPerInch) },
  ]

  return (
    <aside
      className="m-2 w-full max-w-4xl self-start overflow-x-auto xl:flex-1"
      aria-label="Recently compared devices"
      data-testid="compare-box"
    >
      <table className="w-full min-w-xl table-fixed border-collapse text-left text-sm">
        <colgroup>
          <col className="w-28" />
          {compareSlots.map((item, index) => (
            <col key={item ? getCompareKey(item) : index} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th className="border border-gray-300 px-2 py-1 font-semibold">
              <span className="sr-only">Metric</span>
            </th>
            {compareSlots.map((item, index) => (
              <th
                key={item ? getCompareKey(item) : index}
                className="border border-gray-300 px-2 py-1 font-semibold"
                title={item?.label}
              >
                {item ? (
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate">{item.label}</span>
                    <button
                      type="button"
                      className="cursor-pointer text-gray-500 hover:text-black"
                      onClick={() => onRemove(item)}
                      aria-label={`Remove ${item.label} from comparison`}
                    >
                      &times;
                    </button>
                  </div>
                ) : null}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th className="border border-gray-300 px-2 py-1 font-semibold">{row.label}</th>
              {compareSlots.map((item, index) => (
                <td
                  key={item ? `${row.label}-${getCompareKey(item)}` : `${row.label}-${index}`}
                  className="border border-gray-300 px-2 py-1"
                >
                  {item ? row.getValue(item) : ""}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </aside>
  )
}
