import { Range } from "@signal-app/core"
import { useEffect, useState } from "react"
import { useHistory } from "../../../hooks/useHistory"
import { songStore } from "../../../services/services"
import { useRulerEditor } from "./useRulerEditor"

/** The range of time that is selected on the ruler */
export function useTimeRange() {
  const [timeRange, selectTimeRange] = useState<Range | null>(null)
  const { insertTimeRange, deleteTime } = useRulerEditor()
  const { pushHistory } = useHistory()

  const clearTimeRange = () => selectTimeRange(null)

  useEffect(
    () => songStore.subscribeSongLoaded(() => selectTimeRange(null)),
    [],
  )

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
