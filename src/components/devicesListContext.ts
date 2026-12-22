import { createContext, type Dispatch, type SetStateAction } from "react"
import type { Action } from "../reducers/displayDataReducer"
import type { CompareHistoryItem } from "./CompareBox"

export type AnimatingItems = { [key: string]: boolean }

type DevicesListContextType = {
  dispatch: Dispatch<Action>
  animatingItems: AnimatingItems
  setAnimatingItems: Dispatch<SetStateAction<AnimatingItems>>
  onCompareSelection: (item: CompareHistoryItem) => void
}

export const DevicesListContext = createContext<DevicesListContextType>({
  dispatch: () => {},
  animatingItems: {},
  setAnimatingItems: () => {},
  onCompareSelection: () => {},
})
