import { ClipboardDataSchema, ValueEventType } from "@signal-app/control-editor"
import { useHistory } from "../../../hooks/useHistory"
import { usePlayer } from "../../../hooks/usePlayer"
import {
  readClipboardData,
  readJSONFromClipboard,
  writeClipboardData,
} from "../../../services/Clipboard"
import { useControlEditor } from "./useControlEditor"
import { useControlSelection } from "./useControlSelection"

export const useCreateOrUpdateControlEventsValue = () => {
  const controlEditor = useControlEditor()
  const { getPosition } = usePlayer()
  const { pushHistory } = useHistory()
  const { selectedEventIds } = useControlSelection()

  return (value: number) => {
    pushHistory()

    controlEditor.createOrUpdateItemValue(
      selectedEventIds,
      value,
      getPosition(),
    )
  }
}

// value is in display units (e.g. pitch bend center is 0)
export const useUpdateControlEventsValue = () => {
  const controlEditor = useControlEditor()
  const { pushHistory } = useHistory()

  return (eventIds: readonly number[], value: number) => {
    if (controlEditor.getItemsByIds(eventIds).length === 0) {
      return
    }

    pushHistory()
    controlEditor.createOrUpdateItemValue(
      eventIds,
      ValueEventType.fromDisplayValue(controlEditor.type, value),
      0,
    )
  }
}

export const useSelectAllControlEvents = () => {
  const controlEditor = useControlEditor()
  const { setSelection, setSelectedEventIds } = useControlSelection()

  return () => {
    setSelection(null)
    setSelectedEventIds(controlEditor.listItems().map((item) => item.id))
  }
}

export const useDeleteControlSelection = () => {
  const { pushHistory } = useHistory()
  const { selectedEventIds, setSelection } = useControlSelection()
  const controlEditor = useControlEditor()

  return () => {
    if (selectedEventIds.length === 0) {
      return
    }

    pushHistory()

    controlEditor.removeItems(selectedEventIds)
    setSelection(null)
  }
}

export const useCopyControlSelection = () => {
  const { selectedEventIds } = useControlSelection()
  const controlEditor = useControlEditor()

  return async () => {
    if (selectedEventIds.length === 0) {
      return
    }
    const data = controlEditor.getItemsClipboardData(selectedEventIds)
    if (!data) {
      return
    }

    await writeClipboardData(data)
  }
}

export const usePasteControlSelection = () => {
  const { getPosition } = usePlayer()
  const { pushHistory } = useHistory()
  const controlEditor = useControlEditor()

  return async (e?: ClipboardEvent) => {
    const obj = e ? readJSONFromClipboard(e) : await readClipboardData()
    const { data } = ClipboardDataSchema.safeParse(obj)

    if (
      !data ||
      !ValueEventType.equals(data.valueEventType, controlEditor.type)
    ) {
      return
    }

    pushHistory()
    controlEditor.pasteItemsAtPosition(data, getPosition())
  }
}

export const useCutControlSelection = () => {
  const copyControlSelection = useCopyControlSelection()
  const deleteControlSelection = useDeleteControlSelection()

  return () => {
    copyControlSelection()
    deleteControlSelection()
  }
}

export const useDuplicateControlSelection = () => {
  const { pushHistory } = useHistory()
  const { selectedEventIds, setSelectedEventIds } = useControlSelection()
  const controlEditor = useControlEditor()

  return () => {
    if (selectedEventIds.length === 0) {
      return
    }

    pushHistory()

    // select the created events
    const addedEventIds = controlEditor.duplicateItems(selectedEventIds)
    setSelectedEventIds([...addedEventIds])
  }
}
