import { createEventListEditor } from "@signal-app/event-list-editor"
import type { FC, ReactNode } from "react"
import { useDisposableTrackEditor } from "../../../hooks/useTrackEditor"
import { usePianoRoll } from "../../piano-roll/hooks/usePianoRoll"
import { EventListEditorProvider } from "../hooks/useEventListEditor"

export const EventListProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { selectedTrackId } = usePianoRoll()
  const eventListEditor = useDisposableTrackEditor(
    selectedTrackId,
    createEventListEditor,
  )

  if (eventListEditor === undefined) {
    return null
  }

  return (
    <EventListEditorProvider value={eventListEditor}>
      {children}
    </EventListEditorProvider>
  )
}
