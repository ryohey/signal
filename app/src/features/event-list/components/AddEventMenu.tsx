import styled from "@emotion/styled"
import type { NewEventKind } from "@signal-app/event-list-editor"
import {
  IconButton,
  Menu,
  MenuDivider,
  MenuHotKey,
  MenuItem,
} from "@signal-app/ui"
import AddIcon from "mdi-react/AddIcon"
import { type FC, useRef, useState } from "react"
import { useTrackSelector } from "../../../hooks/useTrackSelector"
import type { LocalizationKey } from "../../../localize/useLocalization"
import { Localized, useLocalization } from "../../../localize/useLocalization"
import { usePianoRoll } from "../../piano-roll/hooks/usePianoRoll"
import { useEventListEditor } from "../hooks/useEventListEditor"

const AddButton = styled(IconButton)`
  width: 1.5rem;
  height: 1.5rem;
  margin-left: 0.25rem;
  flex-shrink: 0;
`

type KindItem = { kind: NewEventKind; name: LocalizationKey }

const CHANNEL_KINDS: readonly KindItem[] = [
  { kind: "note", name: "note" },
  { kind: "controller", name: "control-change" },
  { kind: "programChange", name: "program-change" },
  { kind: "pitchBend", name: "pitch-bend" },
]

const CONDUCTOR_KINDS: readonly KindItem[] = [
  { kind: "setTempo", name: "tempo" },
]

export const EVENT_ID_ATTRIBUTE = "data-event-id"

// The event whose row, or a cell of it, has the focus
const getFocusedEventId = (): number | null => {
  const id = document.activeElement
    ?.closest(`[${EVENT_ID_ATTRIBUTE}]`)
    ?.getAttribute(EVENT_ID_ATTRIBUTE)
  return id == null ? null : parseInt(id, 10)
}

export const AddEventMenu: FC<{
  addEvent: (kind: NewEventKind, atEventId: number | null) => void
  duplicateEvent: (id: number) => void
}> = ({ addEvent, duplicateEvent }) => {
  const editor = useEventListEditor()
  const localized = useLocalization()
  const { selectedTrackId } = usePianoRoll()
  const isConductorTrack = useTrackSelector(
    selectedTrackId,
    (track) => track.isConductorTrack,
  )
  // The menu takes the focus, so remember which row had it
  const [focusedEventId, setFocusedEventId] = useState<number | null>(null)
  const [canDuplicate, setCanDuplicate] = useState(false)
  const isAdded = useRef(false)

  const onOpenChange = (open: boolean) => {
    if (open) {
      isAdded.current = false
      const id = getFocusedEventId()
      setFocusedEventId(id)
      setCanDuplicate(id !== null && editor.canDuplicateEvent(id))
    }
  }

  return (
    <Menu
      onOpenChange={onOpenChange}
      onCloseAutoFocus={(e) => {
        // The row of the new event takes the focus instead
        if (isAdded.current) {
          e.preventDefault()
        }
      }}
      trigger={
        <AddButton
          title={localized["add-event"]}
          aria-label={localized["add-event"]}
        >
          <AddIcon size="1rem" />
        </AddButton>
      }
    >
      {(isConductorTrack ? CONDUCTOR_KINDS : CHANNEL_KINDS).map(
        ({ kind, name }) => (
          <MenuItem
            key={kind}
            onClick={() => {
              isAdded.current = true
              addEvent(kind, focusedEventId)
            }}
          >
            <Localized name={name} />
          </MenuItem>
        ),
      )}
      <MenuDivider />
      <MenuItem
        disabled={!canDuplicate}
        onClick={() => {
          if (focusedEventId !== null) {
            isAdded.current = true
            duplicateEvent(focusedEventId)
          }
        }}
      >
        <Localized name="duplicate-event" />
        <MenuHotKey>Ins</MenuHotKey>
      </MenuItem>
    </Menu>
  )
}
