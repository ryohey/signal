import { Point } from "@signal-app/geometry"
import { atom } from "jotai"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { use } from "react"
import { getOffsetPos } from "../../../helpers/mouseEvent"
import { tickScrollSlice } from "../../../hooks/useTickScroll"
import { NoteCoordTransform } from "../entities/NoteCoordTransform"
import { keyScrollSlice } from "./useKeyScroll"
import { PianoRollStoreContext } from "./usePianoRoll"

const noteCoordTransformSlice = atomSlice({
  state: {
    transform: atom(
      (get) =>
        new NoteCoordTransform(
          get(tickScrollSlice.state.transform),
          get(keyScrollSlice.state.transform),
        ),
    ),
  },
  actions: {
    scrollBy: atom(null, (_get, set, dx: number, dy: number) => {
      set(tickScrollSlice.actions.setScrollLeftInPixels, (prev) => prev - dx)
      set(keyScrollSlice.state.scrollTop, (prev) => prev - dy)
    }),
    // convert mouse position to the local coordinate on the canvas
    getLocal: atom(
      null,
      (get, _set, e: { offsetX: number; offsetY: number }): Point =>
        Point.add(getOffsetPos(e), {
          x: get(tickScrollSlice.state.scrollLeft),
          y: get(keyScrollSlice.state.scrollTop),
        }),
    ),
  },
})

// Bound to the tick scroll scope, because some
// callers (e.g. keyboard shortcuts) are outside PianoRollScope.
export function useNoteCoordTransform() {
  const { tickScrollScope } = use(PianoRollStoreContext)
  return useAtomSlice(noteCoordTransformSlice, { store: tickScrollScope })
}
