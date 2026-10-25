import { atom, useSetAtom } from "jotai"
import { useHydrateAtoms } from "jotai/utils"
import type { Store } from "jotai/vanilla/store"
import { createScope, ScopeProvider } from "jotai-scope"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { clamp } from "lodash-es"
import { type SetStateAction, useEffect } from "react"
import { Layout } from "../Constants"
import { TickTransform } from "../entities/transform/TickTransform"
import { useIsPlaying, usePlayerPosition } from "./usePlayer"
import { useSongSelector } from "./useSongSelector"

interface TickScrollConfig {
  readonly minScaleX: number
  readonly maxScaleX: number
}

export const createTickScrollScope = (parentStore: Store) =>
  createScope({
    atoms: new Set([
      rawScrollLeftTicksAtom,
      rawScaleXAtom,
      state.canvasWidth,
      state.autoScroll,
      minScaleXAtom,
      maxScaleXAtom,
      endTickAtom,
    ]),
    parentStore,
  })

type TickScrollScopedStore = ReturnType<typeof createTickScrollScope>

export function TickScrollProvider({
  scope,
  minScaleX,
  maxScaleX,
  children,
}: {
  scope: TickScrollScopedStore
  children: React.ReactNode
} & TickScrollConfig) {
  const endOfSong = useSongSelector((song) => song.endOfSong)
  const isPlaying = useIsPlaying()
  const position = usePlayerPosition()
  const triggerAutoScroll = useSetAtom(triggerAutoScrollAtom, { store: scope })
  const setEndTick = useSetAtom(endTickAtom, { store: scope })

  useHydrateAtoms(
    [
      [minScaleXAtom, minScaleX],
      [maxScaleXAtom, maxScaleX],
    ],
    { store: scope },
  )

  // keep endTick updated
  useEffect(() => {
    setEndTick(endOfSong)
  }, [setEndTick, endOfSong])

  useEffect(() => {
    if (isPlaying) {
      triggerAutoScroll(position)
    }
  }, [triggerAutoScroll, isPlaying, position])

  return <ScopeProvider scope={scope}>{children}</ScopeProvider>
}

export function useTickScroll(store?: Store) {
  return useAtomSlice(
    tickScrollSlice,
    store === undefined ? undefined : { store },
  )
}

export function useCursorX(store?: Store) {
  const position = usePlayerPosition()
  const { transform } = useTickScroll(store)
  return transform.getX(position)
}

// private atoms
const rawScrollLeftTicksAtom = atom(0)
const rawScaleXAtom = atom(1)
const endTickAtom = atom(0) // bridge to Song.endOfSong
const minScaleXAtom = atom(0.15)
const maxScaleXAtom = atom(15)

const state = {
  autoScroll: atom(true),
  canvasWidth: atom(0),
  scrollLeftTicks: atom((get) => get(rawScrollLeftTicksAtom)),
  // keeps scaleX in range
  scaleX: atom(
    (get) => get(rawScaleXAtom),
    (get, set, scaleX: number) => {
      set(rawScaleXAtom, clamp(scaleX, get(minScaleXAtom), get(maxScaleXAtom)))
    },
  ),
  transform: atom(
    (get) => new TickTransform(Layout.pixelsPerTick * get(rawScaleXAtom)),
  ),
  scrollLeft: atom((get): number =>
    Math.round(get(state.transform).getX(get(rawScrollLeftTicksAtom))),
  ),
  contentWidth: atom((get): number => {
    const transform = get(state.transform)
    const canvasWidth = get(state.canvasWidth)
    const scrollLeft = get(state.scrollLeft)
    const trackEndTick = get(endTickAtom)
    const startTick = transform.getTick(scrollLeft)
    const widthTick = transform.getTick(canvasWidth)
    const endTick = startTick + widthTick
    return transform.getX(Math.max(trackEndTick, endTick))
  }),
  tickRange: atom((get): readonly [number, number] => {
    const transform = get(state.transform)
    const scrollLeft = get(state.scrollLeft)
    const canvasWidth = get(state.canvasWidth)
    const startTick = transform.getTick(scrollLeft)
    const endTick = transform.getTick(scrollLeft + canvasWidth)
    return [startTick, endTick] as const
  }),
}

const setScrollLeftInPixelsAtom = atom(
  null,
  (get, set, value: SetStateAction<number>) => {
    const x = typeof value === "function" ? value(get(state.scrollLeft)) : value
    const transform = get(state.transform)
    const canvasWidth = get(state.canvasWidth)
    const contentWidth = get(state.contentWidth)
    const maxX = contentWidth - canvasWidth
    const scrollLeft = clamp(x, 0, maxX)
    set(rawScrollLeftTicksAtom, transform.getTick(scrollLeft))
  },
)

const setScrollLeftInTicksAtom = atom(null, (get, set, ticks: number) => {
  const transform = get(state.transform)
  set(setScrollLeftInPixelsAtom, transform.getX(ticks))
})

const triggerAutoScrollAtom = atom(null, (get, set, playerPosition: number) => {
  const transform = get(state.transform)
  const scrollLeftTicks = get(rawScrollLeftTicksAtom)
  const canvasWidth = get(state.canvasWidth)
  const autoScroll = get(state.autoScroll)

  const playheadPosition = transform.getX(playerPosition - scrollLeftTicks)
  const playheadInScrollZone =
    playheadPosition < 0 || playheadPosition > canvasWidth * 0.7

  // if the user needs to scroll to comfortably view the playhead.
  if (autoScroll && playheadInScrollZone) {
    set(rawScrollLeftTicksAtom, playerPosition)
  }
})

export const tickScrollSlice = atomSlice({
  state,
  actions: {
    getTick: atom(null, (get, _set, offsetX: number) => {
      const transform = get(state.transform)
      const scrollLeft = get(state.scrollLeft)
      return transform.getTick(offsetX + scrollLeft)
    }),
    setScrollLeftInPixels: setScrollLeftInPixelsAtom,
    // Unlike setting scrollLeftTicks, this keeps the scroll position within the content area
    setScrollLeftInTicks: setScrollLeftInTicksAtom,
    // Scrolls so that the tick is visible: to the tick when it is left of the view,
    // or so that it is at 70% of the width when it is right of the view
    scrollToShowTick: atom(null, (get, set, tick: number) => {
      const transform = get(state.transform)
      const scrollLeft = get(state.scrollLeft)
      const canvasWidth = get(state.canvasWidth)
      const x = transform.getX(tick)
      if (x < scrollLeft) {
        set(setScrollLeftInPixelsAtom, x)
      } else if (x > scrollLeft + canvasWidth) {
        set(setScrollLeftInPixelsAtom, x - canvasWidth * 0.7)
      }
    }),
    scaleAroundPointX: atom(
      null,
      (get, set, scaleXDelta: number, pixelX: number) => {
        const minScaleX = get(minScaleXAtom)
        const maxScaleX = get(maxScaleXAtom)
        const transform = get(state.transform)
        const scrollLeft = get(state.scrollLeft)
        const pixelXInTicks0 = transform.getTick(scrollLeft + pixelX)
        set(rawScaleXAtom, (prev) =>
          clamp(prev * (1 + scaleXDelta), minScaleX, maxScaleX),
        )
        const updatedTransform = get(state.transform)
        const updatedScrollLeft = get(state.scrollLeft)
        const pixelXInTicks1 = updatedTransform.getTick(
          updatedScrollLeft + pixelX,
        )
        const scrollInTicks = pixelXInTicks1 - pixelXInTicks0
        const scrollLeftTicks = get(rawScrollLeftTicksAtom)
        set(setScrollLeftInTicksAtom, scrollLeftTicks - scrollInTicks)
      },
    ),
  },
})
