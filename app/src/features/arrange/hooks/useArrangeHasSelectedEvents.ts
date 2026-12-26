import { useCallback } from "react"
import { useDerivedValue } from "../../../hooks/useDerivedValue"
import { useArrangeEditor } from "./useArrangeEditor"
import { useArrangeView } from "./useArrangeView"

// Whether there is anything in the selected range for a menu item to work on
export function useArrangeHasSelectedEvents() {
  const { selection } = useArrangeView()
  const arrangeEditor = useArrangeEditor()

  return useDerivedValue(
    arrangeEditor.observeItems,
    useCallback(
      () => selection !== null && arrangeEditor.hasEventsInSelection(selection),
      [arrangeEditor, selection],
    ),
  )
}
