import { Point } from "@signal-app/geometry"
import { atom } from "jotai"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { getOffsetPos } from "../../../helpers/mouseEvent"
import { tickScrollSlice } from "../../../hooks/useTickScroll"
import { TempoCoordTransform } from "../entities/TempoCoordTransform"

const state = {
  canvasHeight: atom(0),
  transform: atom(
    (get): TempoCoordTransform =>
      new TempoCoordTransform(
        get(tickScrollSlice.state.transform),
        get(state.canvasHeight),
      ),
  ),
}

const tempoTransformSlice = atomSlice({
  state,
  actions: {
    // convert mouse position to the local coordinate on the canvas
    getLocal: atom(
      null,
      (get, _set, e: { offsetX: number; offsetY: number }): Point =>
        Point.add(getOffsetPos(e), {
          x: get(tickScrollSlice.state.scrollLeft),
          y: 0,
        }),
    ),
  },
})

export const useTempoTransform = () => useAtomSlice(tempoTransformSlice)
