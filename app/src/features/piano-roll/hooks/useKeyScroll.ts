import { atom, type SetStateAction } from "jotai"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { clamp } from "lodash-es"
import { Layout } from "../../../Constants"
import { KeyTransform } from "../entities/KeyTransform"

const SCALE_Y_MIN = 0.5
const SCALE_Y_MAX = 4

export const useKeyScroll = () => useAtomSlice(keyScrollSlice)

const state = {
  canvasHeight: atom(0),
  scaleY: atom(1),
  scrollTopKeys: atom(70), // Default to middle of the piano roll
  transform: atom(
    (get): KeyTransform =>
      new KeyTransform(Layout.keyHeight * get(state.scaleY), 127),
  ),
  scrollTop: atom(
    (get): number =>
      Math.round(get(state.transform).getY(get(state.scrollTopKeys))),
    (get, set, value: SetStateAction<number>) => {
      const y =
        typeof value === "function" ? value(get(state.scrollTop)) : value
      const transform = get(state.transform)
      const canvasHeight = get(state.canvasHeight)
      const maxY = transform.getMaxY() - canvasHeight
      const scrollTop = clamp(y, 0, maxY)
      set(state.scrollTopKeys, transform.getNoteNumberFractional(scrollTop))
    },
  ),
  contentHeight: atom((get): number => get(state.transform).getMaxY()),
}

export const keyScrollSlice = atomSlice({
  state,
  actions: {
    // Read at call time in handlers that scroll while they run
    getScrollTop: atom(null, (get) => get(state.scrollTop)),
    scaleAroundPointY: atom(
      null,
      (get, set, scaleYDelta: number, pixelY: number) => {
        const transform = get(state.transform)
        const scrollTop = get(state.scrollTop)
        const pixelYInKeys0 = transform.getNoteNumberFractional(
          scrollTop + pixelY,
        )
        set(state.scaleY, (prev) =>
          clamp(prev * (1 + scaleYDelta), SCALE_Y_MIN, SCALE_Y_MAX),
        )
        const updatedTransform = get(state.transform)
        const updatedScrollTop = get(state.scrollTop)
        const pixelYInKeys1 = updatedTransform.getNoteNumberFractional(
          updatedScrollTop + pixelY,
        )
        const scrollInKeys = pixelYInKeys1 - pixelYInKeys0
        set(state.scrollTopKeys, (prev) => prev - scrollInKeys)
      },
    ),
  },
})
