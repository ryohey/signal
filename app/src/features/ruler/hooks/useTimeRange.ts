import { Range } from "@signal-app/core"
import { useEffect, useState } from "react"
import { useHistory } from "../../../hooks/useHistory"
import { songStore } from "../../../services/services"
import { useRulerEditor } from "./useRulerEditor"

/** The range of time that is selected on the ruler */
export function useTimeRange({ isMenuOpen }: { isMenuOpen: boolean }) {
  const [timeRange, selectTimeRange] = useState<Range | null>(null)
  const { insertTimeRange, deleteTime } = useRulerEditor()
  const { pushHistory } = useHistory()

  const clearTimeRange = () => selectTimeRange(null)

  useEffect(
    () => songStore.subscribeSongLoaded(() => selectTimeRange(null)),
    [],
  )

  const isWatchingClicks = timeRange !== null && !isMenuOpen

  // A click anywhere else clears the range. The ruler handles its own clicks,
  // and the context menu needs the range.
  useEffect(() => {
    if (!isWatchingClicks) {
      return
    }
    const onPointerDown = (e: PointerEvent) => {
      const isOnRuler =
        e.target instanceof Element && e.target.closest("[data-ruler]") !== null
      if (e.button === 0 && !isOnRuler) {
        selectTimeRange(null)
      }
    }
    document.addEventListener("pointerdown", onPointerDown, { capture: true })
    return () =>
      document.removeEventListener("pointerdown", onPointerDown, {
        capture: true,
      })
  }, [isWatchingClicks])

  return {
    timeRange,
    selectTimeRange,
    clearTimeRange,
    isInTimeRange: (tick: number) =>
      timeRange !== null && Range.contains(timeRange, tick),
    // The range stays and shows the new time
    insertTimeRange: () => {
      if (timeRange !== null) {
        pushHistory()
        insertTimeRange(timeRange)
      }
    },
    deleteTimeRange: () => {
      if (timeRange !== null) {
        pushHistory()
        deleteTime(timeRange)
        clearTimeRange()
      }
    },
  }
}
