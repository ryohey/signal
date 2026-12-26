import { useElectronMenu } from "../../../hooks/useElectronMenu"
import { useGlobalClipboardEvents } from "../../../hooks/useGlobalClipboardEvents"
import { isEventListFocused } from "../helpers/focus"
import type { useEventListActions } from "./useEventListActions"

export function useEventListGlobalKeyboardShortcut(
  selectedIds: readonly number[],
  {
    cutEvents,
    copyEvents,
    pasteEvents,
    duplicateEvents,
    removeEvents,
  }: Pick<
    ReturnType<typeof useEventListActions>,
    | "cutEvents"
    | "copyEvents"
    | "pasteEvents"
    | "duplicateEvents"
    | "removeEvents"
  >,
) {
  const whileFocused = (run: (ids: readonly number[]) => void) => () => {
    if (isEventListFocused()) {
      run(selectedIds)
    }
  }

  useGlobalClipboardEvents({
    onCut: whileFocused(cutEvents),
    onCopy: whileFocused(copyEvents),
    onPaste: whileFocused(([id]) => pasteEvents(id ?? null)),
  })

  useElectronMenu({
    onDuplicate: whileFocused(duplicateEvents),
    onDelete: whileFocused(removeEvents),
  })
}
