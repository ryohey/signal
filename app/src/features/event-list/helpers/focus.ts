import { isTextField } from "../../../helpers/isTextField"

export const EVENT_LIST_ATTRIBUTE = "data-event-list"
export const EVENT_ID_ATTRIBUTE = "data-event-id"

// These ask the document, because a menu of the desktop app takes the focus of
// the window

// Whether the list or one of its rows has the focus. While a cell is typed
// into, the keys work on its text instead.
export const isEventListFocused = () =>
  document.activeElement?.closest(`[${EVENT_LIST_ATTRIBUTE}]`) != null &&
  !isTextField(document.activeElement)

// The event whose row, or a cell of it, has the focus
export const getFocusedEventId = (): number | null => {
  const id = document.activeElement
    ?.closest(`[${EVENT_ID_ATTRIBUTE}]`)
    ?.getAttribute(EVENT_ID_ATTRIBUTE)
  return id == null ? null : parseInt(id, 10)
}
