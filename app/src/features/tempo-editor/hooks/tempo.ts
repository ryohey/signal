import { ClipboardDataSchema } from "@signal-app/tempo-editor"
import { useHistory } from "../../../hooks/useHistory"
import { usePlayer } from "../../../hooks/usePlayer"
import {
  readClipboardData,
  readJSONFromClipboard,
  writeClipboardData,
} from "../../../services/Clipboard"
import { useTempoEditor, useTempoEditorService } from "./useTempoEditor"

export const useSelectAllTempoEvents = () => {
  const tempoEditor = useTempoEditorService()
  const { setSelection, setSelectedEventIds } = useTempoEditor()

  return () => {
    setSelection(null)
    setSelectedEventIds(tempoEditor.listItems().map((item) => item.id))
  }
}

export const useDeleteTempoSelection = () => {
  const tempoEditor = useTempoEditorService()
  const { pushHistory } = useHistory()
  const { selectedEventIds, setSelection } = useTempoEditor()

  return () => {
    if (selectedEventIds.length === 0) {
      return
    }

    pushHistory()

    tempoEditor.removeItems(selectedEventIds)
    setSelection(null)
  }
}

export const useCopyTempoSelection = () => {
  const tempoEditor = useTempoEditorService()
  const { selectedEventIds } = useTempoEditor()

  return async () => {
    const data = tempoEditor.getItemsClipboardData(selectedEventIds)
    if (!data) {
      return
    }
    await writeClipboardData(data)
  }
}

export const usePasteTempoSelection = () => {
  const { getPosition } = usePlayer()
  const { pushHistory } = useHistory()
  const tempoEditor = useTempoEditorService()

  return async (e?: ClipboardEvent) => {
    const obj = e ? readJSONFromClipboard(e) : await readClipboardData()
    const { data } = ClipboardDataSchema.safeParse(obj)

    if (!data) {
      return
    }

    pushHistory()
    tempoEditor.pasteItemsAtPosition(data, getPosition())
  }
}

export const useCutTempoSelection = () => {
  const copyTempoSelection = useCopyTempoSelection()
  const deleteTempoSelection = useDeleteTempoSelection()

  return () => {
    copyTempoSelection()
    deleteTempoSelection()
  }
}

export const useDuplicateTempoSelection = () => {
  const tempoEditor = useTempoEditorService()
  const { pushHistory } = useHistory()
  const { selectedEventIds, setSelectedEventIds } = useTempoEditor()

  return () => {
    if (selectedEventIds.length === 0) {
      return
    }

    pushHistory()

    const addedEventIds = tempoEditor.duplicateItems(selectedEventIds)

    // select the created events
    setSelectedEventIds(addedEventIds)
  }
}
