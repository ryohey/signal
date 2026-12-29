import type { SetStateAction } from "react"
import { BAR_WIDTH } from "../components/inputs/ScrollBar"
import type { DragHandler } from "../helpers/observeDrag"
import { observeScrollingDrag } from "../helpers/observeScrollingDrag"
import { usePlayer } from "./usePlayer"
import { useTickScroll } from "./useTickScroll"

export interface VerticalScroll {
  // height at the bottom of the view that is covered by a scroll bar
  readonly insetBottom: number
  getScrollTop: () => number
  setScrollTop: (value: SetStateAction<number>) => void
}

// a little more than the scroll bar, so that the pointer can go past it
const INSET_RIGHT = BAR_WIDTH + 8

/**
 * Observes a drag that scrolls the timeline while the pointer is at its edge.
 * Without `vertical` it only scrolls in time.
 */
export const useScrollingDrag = (vertical?: VerticalScroll) => {
  const { getScrollLeft, setScrollLeftInPixels, setAutoScroll } =
    useTickScroll()
  const { getIsPlaying } = usePlayer()

  return (e: PointerEvent, handler: DragHandler) =>
    observeScrollingDrag(
      e,
      {
        insets: { right: INSET_RIGHT, bottom: vertical?.insetBottom ?? 0 },
        getScroll: () => ({
          x: getScrollLeft(),
          y: vertical?.getScrollTop() ?? 0,
        }),
        scrollBy: ({ x, y }) => {
          if (x !== 0) {
            setScrollLeftInPixels((prev) => prev + x)
            // otherwise the view goes back to the playback position
            if (getIsPlaying()) {
              setAutoScroll(false)
            }
          }
          if (y !== 0) {
            vertical?.setScrollTop((prev) => prev + y)
          }
        },
      },
      handler,
    )
}
