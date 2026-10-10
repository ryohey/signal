import { atom, type SetStateAction, useSetAtom } from "jotai"
import type { Store } from "jotai/vanilla/store"
import { createScope } from "jotai-scope"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { clamp } from "lodash"
import { createContext, useContext, useEffect } from "react"
import { Layout } from "../../../Constants"
import { BAR_WIDTH } from "../../../components/inputs/ScrollBar"
import { TrackTransform } from "../entities/TrackTransform"
import { useArrangeTrackCount } from "./useArrangeTrackCount"

const DEFAULT_TRACK_HEIGHT = 64
const SCALE_Y_MIN = 0.5
const SCALE_Y_MAX = 4

export const createTrackScrollScope = (parentStore: Store) =>
  createScope({
    atoms: new Set([
      state.canvasHeight,
      state.contentHeight,
      rawScaleYAtom,
      rawScrollTopAtom,
      state.trackHeight,
      trackCountAtom,
    ]),
    parentStore,
  })

// biome-ignore lint/style/noNonNullAssertion: we assume the provider is always used
const TrackScrollContext = createContext<Store>(null!)

export function TrackScrollProvider({
  scope,
  children,
}: {
  scope: Store
  children: React.ReactNode
}) {
  const trackCount = useArrangeTrackCount()
  const setTrackCount = useSetAtom(trackCountAtom, { store: scope })

  // keep trackCountAtom updated
  useEffect(() => {
    setTrackCount(trackCount)
  }, [trackCount, setTrackCount])

  return (
    <TrackScrollContext.Provider value={scope}>
      {children}
    </TrackScrollContext.Provider>
  )
}

// Vertical scroll for ArrangeView
export function useTrackScroll(store?: Store) {
  const contextStore = useContext(TrackScrollContext)
  return useAtomSlice(trackScrollSlice, { store: store ?? contextStore })
}

// private atoms; state.scaleY and state.scrollTop keep them in range
const rawScaleYAtom = atom(1)
const rawScrollTopAtom = atom(0)
const trackCountAtom = atom(0) // bridge atom to get track count from SongStore

const state = {
  canvasHeight: atom(0),
  scaleY: atom(
    (get) => get(rawScaleYAtom),
    (get, set, scaleY: number) => {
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

const trackScrollSlice = atomSlice({ state })
