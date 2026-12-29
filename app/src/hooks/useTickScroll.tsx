import { atom, type Store, useSetAtom } from "jotai"
import { useHydrateAtoms } from "jotai/utils"
import { createScope, ScopeProvider } from "jotai-scope"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { clamp } from "lodash-es"
import { type SetStateAction, useEffect } from "react"
import { Layout } from "../Constants"
import { TickTransform } from "../entities/transform/TickTransform"
import { player } from "../services/services"
import { useIsCompact } from "./useIsCompact"
import { getHeardTick, useIsPlaying } from "./usePlayer"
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
  const triggerAutoScroll = useSetAtom(triggerAutoScrollAtom, { store: scope })
  const setEndTick = useSetAtom(endTickAtom, { store: scope })
  const setAutoScroll = useSetAtom(state.autoScroll, { store: scope })
  const isCompact = useIsCompact()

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

  // There is no button for it on a phone, and every look around turns it off
  useEffect(() => {
    if (isCompact && isPlaying) {
      setAutoScroll(true)
    }
  }, [isCompact, isPlaying, setAutoScroll])

  useEffect(() => {
    if (!isPlaying) {
      return
    }
    const follow = () => triggerAutoScroll(getHeardTick())
    follow()
    return player.onPositionChanged.subscribe(follow)
  }, [triggerAutoScroll, isPlaying])

  return <ScopeProvider scope={scope}>{children}</ScopeProvider>
}

export function useTickScroll(store?: Store) {
  return useAtomSlice(
    tickScrollSlice,
    store === undefined ? undefined : { store },
  )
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

// How the view follows a tick that goes past the right side, as fractions of the canvas width
interface FollowTickPolicy {
  // scroll when the tick is right of this position
  readonly scrollThreshold: number
  // where to place the tick after scrolling
  readonly placement: number
}

// page to the next screen while playing
const PLAYBACK_FOLLOW: FollowTickPolicy = { scrollThreshold: 0.7, placement: 0 }

// only scroll when the tick is out of the view, so that seeking by clicking in the view does not scroll
const SEEK_FOLLOW: FollowTickPolicy = { scrollThreshold: 1, placement: 0.7 }

// Scrolls so that the tick is visible. A tick left of the view is placed at the left edge.
const followTickAtom = atom(
  null,
  (get, set, tick: number, policy: FollowTickPolicy) => {
    const x = get(state.transform).getX(tick)
    const scrollLeft = get(state.scrollLeft)
    const canvasWidth = get(state.canvasWidth)
    const screenX = x - scrollLeft

    if (screenX < 0) {
      set(setScrollLeftInPixelsAtom, x)
    } else if (screenX > canvasWidth * policy.scrollThreshold) {
      set(setScrollLeftInPixelsAtom, x - canvasWidth * policy.placement)
    }
  },
)

const triggerAutoScrollAtom = atom(null, (get, set, playerPosition: number) => {
  if (get(state.autoScroll)) {
    set(followTickAtom, playerPosition, PLAYBACK_FOLLOW)
  }
})

export const tickScrollSlice = atomSlice({
  state,
  actions: {
    // Read at call time in handlers that scroll while they run
    getScrollLeft: atom(null, (get) => get(state.scrollLeft)),
    getTick: atom(null, (get, _set, offsetX: number) => {
      const transform = get(state.transform)
      const scrollLeft = get(state.scrollLeft)
      return transform.getTick(offsetX + scrollLeft)
    }),
    setScrollLeftInPixels: setScrollLeftInPixelsAtom,
    // Unlike setting scrollLeftTicks, this keeps the scroll position within the content area
    setScrollLeftInTicks: setScrollLeftInTicksAtom,
    // Scrolls so that a tick the player seeked to is visible
    scrollToShowTick: atom(null, (_get, set, tick: number) =>
      set(followTickAtom, tick, SEEK_FOLLOW),
    ),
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
