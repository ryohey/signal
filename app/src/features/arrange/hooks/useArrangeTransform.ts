import { atom } from "jotai"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { tickScrollSlice } from "../../../hooks/useTickScroll"
import { ArrangeCoordTransform } from "../entities/ArrangeCoordTransform"
import { trackScrollSlice } from "./useTrackScroll"

const arrangeTransformSlice = atomSlice({
  state: {
    trackTransform: atom(
      (get) =>
        new ArrangeCoordTransform(
          get(tickScrollSlice.state.transform),
          get(trackScrollSlice.state.transform),
        ),
    ),
  },
  actions: {
    scrollBy: atom(null, (_get, set, x: number, y: number) => {
      set(tickScrollSlice.actions.setScrollLeftInPixels, (prev) => prev - x)
      set(trackScrollSlice.state.scrollTop, (prev) => prev - y)
    }),
  },
})

export const useArrangeTransform = () => useAtomSlice(arrangeTransformSlice)
