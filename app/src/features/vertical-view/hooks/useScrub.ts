import { type PointerEvent, type RefObject, useEffect, useRef } from "react"
import { observeDrag } from "../../../helpers/observeDrag"
import { getHeardTick, usePlayer } from "../../../hooks/usePlayer"
import { useVerticalZoom } from "./useVerticalView"

const WHEEL_END_DELAY = 200
const ZOOM_PER_WHEEL_PIXEL = 0.005

/**
 * Moves the playback position by pulling the notes with the pointer or the
 * wheel, and zooms with Ctrl or ⌘ and the wheel. Playback pauses during a drag.
 */
export function useScrub(
  ref: RefObject<HTMLElement | null>,
  pixelsPerTick: number,
) {
  const { setPosition, pauseForSeek } = usePlayer()
  const { pixelsPerQuarter, setPixelsPerQuarter } = useVerticalZoom()
  // Where the wheel has gone so far. During playback the position runs on, so
  // reading it again for every event would add up.
  const wheelRef = useRef({ tick: 0, time: Number.NEGATIVE_INFINITY })

  const seek = (tick: number) => setPosition(Math.max(0, Math.round(tick)))

  const onWheel = (e: WheelEvent) => {
    e.preventDefault()
    if (e.ctrlKey || e.metaKey) {
      setPixelsPerQuarter(
        pixelsPerQuarter * Math.exp(-e.deltaY * ZOOM_PER_WHEEL_PIXEL),
      )
      return
    }
    const wheel = wheelRef.current
    const startTick =
      e.timeStamp - wheel.time < WHEEL_END_DELAY ? wheel.tick : getHeardTick()
    const tick = Math.max(0, startTick - e.deltaY / pixelsPerTick)
    wheelRef.current = { tick, time: e.timeStamp }
    seek(tick)
  }

  // React listens to the wheel passively, which does not allow preventDefault
  useEffect(() => {
    const element = ref.current
    element?.addEventListener("wheel", onWheel, { passive: false })
    return () => element?.removeEventListener("wheel", onWheel)
  }, [ref, onWheel])

  return {
    onPointerDown: (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0) {
        return
      }
      let drag: { startTick: number; resume: () => void } | null = null
      observeDrag(e.nativeEvent, {
        onMouseMove: (_e, delta) => {
          if (drag === null) {
            drag = { startTick: getHeardTick(), resume: pauseForSeek() }
          }
          seek(drag.startTick + delta.y / pixelsPerTick)
        },
        onMouseUp: () => drag?.resume(),
      })
    },
  }
}
