import { useElectronMenu } from "../../../hooks/useElectronMenu"
import { useGlobalClipboardEvents } from "../../../hooks/useGlobalClipboardEvents"
import { getFocusedEventId, isEventListFocused } from "../helpers/focus"
import type { useEventListActions } from "./useEventListActions"

export function useEventListGlobalKeyboardShortcut({
  cutEvent,
  copyEvent,
  pasteEvent,
  duplicateEvent,
  removeEvent,
}: Pick<
  ReturnType<typeof useEventListActions>,
  "cutEvent" | "copyEvent" | "pasteEvent" | "duplicateEvent" | "removeEvent"
>) {
  const withFocusedEvent = (run: (id: number) => void) => () => {
    const id = isEventListFocused() ? getFocusedEventId() : null
    if (id !== null) {
      run(id)
    }
  }

  useGlobalClipboardEvents({
    onCut: withFocusedEvent(cutEvent),
    onCopy: withFocusedEvent(copyEvent),
    onPaste: () => {
      if (isEventListFocused()) {
        pasteEvent(getFocusedEventId())
      }
    },
  })

  useElectronMenu({
    onDuplicate: withFocusedEvent(duplicateEvent),
    onDelete: withFocusedEvent(removeEvent),
  })
}
