import type { Range } from "@signal-app/core"
import { useArrangeEditor } from "./useArrangeEditor"
import { useArrangeView } from "./useArrangeView"

/** Selects a range of time in every track. */
export const useSelectTimeRange = () => {
  const { setSelection } = useArrangeView()
  const arrangeEditor = useArrangeEditor()

  return ([fromTick, toTick]: Range) =>
    setSelection({
      fromTick,
      toTick,
      fromTrackIndex: 0,
      toTrackIndex: arrangeEditor.getTrackCount(),
    })
}
