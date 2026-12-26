import type { EventListItem } from "@signal-app/event-list-editor"
import { useState } from "react"
import { useEventListEditor } from "./useEventListEditor"

const NONE: readonly number[] = []

/**
 * The selected rows. The selection belongs to the track of the editor, because
 * the ids of another track mean other events.
 */
export function useEventListSelection(items: readonly EventListItem[]) {
  const editor = useEventListEditor()
  const [selection, setSelection] = useState({
    editor,
    ids: NONE,
    // where a range starts
    anchorId: null as number | null,
  })
  const isCurrent = selection.editor === editor
  const ids = new Set(isCurrent ? selection.ids : NONE)

  const select = (ids: readonly number[]) =>
    setSelection({ editor, ids, anchorId: ids[0] ?? null })

  return {
    // In the order of the list, without events that are gone
    selectedIds: items.map((item) => item.id).filter((id) => ids.has(id)),

    select,

    // Selects from the row that was selected first, or else from the given one
    selectRangeTo: (id: number, fallbackAnchorId: number | null) => {
      const indexOf = (id: number | null) =>
        items.findIndex((item) => item.id === id)
      const anchorId =
        [isCurrent ? selection.anchorId : null, fallbackAnchorId].find(
          (id) => indexOf(id) >= 0,
        ) ?? id
      const [from, to] = [indexOf(anchorId), indexOf(id)].sort((a, b) => a - b)
      setSelection({
        editor,
        ids: items.slice(from, to + 1).map((item) => item.id),
        anchorId,
      })
    },
  }
}
