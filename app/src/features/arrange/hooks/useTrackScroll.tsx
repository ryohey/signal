import { atom, type SetStateAction, useSetAtom } from "jotai"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { clamp } from "lodash-es"
import { useEffect } from "react"
import { Layout } from "../../../Constants"
import { BAR_WIDTH } from "../../../components/inputs/ScrollBar"
import { TrackTransform } from "../entities/TrackTransform"
import { useArrangeTrackCount } from "./useArrangeTrackCount"

const DEFAULT_TRACK_HEIGHT = 64
const SCALE_Y_MIN = 0.5
const SCALE_Y_MAX = 4

export function TrackScrollProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const trackCount = useArrangeTrackCount()
  const setTrackCount = useSetAtom(trackCountAtom)

  // keep trackCountAtom updated
  useEffect(() => {
    setTrackCount(trackCount)
  }, [trackCount, setTrackCount])

  return children
}

// Vertical scroll for ArrangeView
export const useTrackScroll = () => useAtomSlice(trackScrollSlice)

// private atoms; state.scaleY and state.scrollTop keep them in range
const rawScaleYAtom = atom(1)
const rawScrollTopAtom = atom(0)
const trackCountAtom = atom(0) // bridge atom to get track count from SongStore

const state = {
  canvasHeight: atom(0),
  scaleY: atom(
    (get) => get(rawScaleYAtom),
    (get, set, value: SetStateAction<number>) => {
      const scaleY =
        typeof value === "function" ? value(get(rawScaleYAtom)) : value
      set(rawScaleYAtom, clamp(scaleY, SCALE_Y_MIN, SCALE_Y_MAX))
      set(state.scrollTop, get(rawScrollTopAtom))
    },
  ),
  scrollTop: atom(
    (get) => get(rawScrollTopAtom),
    (get, set, value: SetStateAction<number>) => {
      const scrollTop =
        typeof value === "function" ? value(get(rawScrollTopAtom)) : value
      const maxOffset =
        get(state.contentHeight) +
        Layout.rulerHeight +
        BAR_WIDTH -
        get(state.canvasHeight)
      set(rawScrollTopAtom, clamp(scrollTop, 0, maxOffset))
    },
  ),
  trackHeight: atom((get) => DEFAULT_TRACK_HEIGHT * get(rawScaleYAtom)),
  transform: atom(
    (get): TrackTransform => new TrackTransform(get(state.trackHeight)),
  ),
  contentHeight: atom((get): number =>
    get(state.transform).getY(get(trackCountAtom)),
  ),
}

export const trackScrollSlice = atomSlice({
  state,
  actions: {
    // Read at call time in handlers that scroll while they run
    getScrollTop: atom(null, (get) => get(state.scrollTop)),
  },
})
