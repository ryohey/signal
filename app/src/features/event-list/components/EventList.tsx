import styled from "@emotion/styled"
import type { EventListItem as EventListItemData } from "@signal-app/event-list-editor"
import { type FC, useEffect, useRef, useState } from "react"
import { List, type RowComponentProps, useListRef } from "react-window"
import { useContextMenu } from "../../../hooks/useContextMenu"
import { Localized } from "../../../localize/useLocalization"
import { EventListProvider } from "../context/EventListProvider"
import {
  EVENT_LIST_ATTRIBUTE,
  getFocusedEventId,
  isEventListFocused,
} from "../helpers/focus"
import { useEventListActions } from "../hooks/useEventListActions"
import { useEventListEditor } from "../hooks/useEventListEditor"
import { useEventListGlobalKeyboardShortcut } from "../hooks/useEventListGlobalKeyboardShortcut"
import { useEventListItems } from "../hooks/useEventListItems"
import { useEventListSelection } from "../hooks/useEventListSelection"
import { AddEventMenu } from "./AddEventMenu"
import { EventListContextMenu } from "./EventListContextMenu"
import { EventListItem } from "./EventListItem"
import { EventListPlayhead } from "./EventListPlayhead"

const ROW_HEIGHT = 35

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  outline: none;
`

const Header = styled.div`
  height: var(--size-ruler-height);
  border-bottom: 1px solid var(--color-divider);
  /* scroll bar width */
  padding-right: 14px;
`

export const Row = styled.div`
  display: grid;
  grid-template-columns: 5em 1fr 5em 5em 5em;

  &[data-selected="true"] {
    background: var(--color-highlight);
  }
`

const EventHeaderCell = styled.div`
  display: flex;
  align-items: center;
  padding-left: 0.5rem;
`

export const Cell = styled.div`
  padding: 0.5rem;

  &:focus-within {
    background: var(--color-highlight);
  }
`

const EventList: FC = () => {
  return (
    <EventListProvider>
      <EventListContent />
    </EventListProvider>
  )
}

const EventListContent: FC = () => {
  const items = useEventListItems()
  const containerRef = useRef<HTMLDivElement>(null)
  const focusList = () => containerRef.current?.focus()
  const { selectedIds, select, selectRangeTo } = useEventListSelection(items)
  const actions = useEventListActions({ select, focusList })
  const { revealedEvent, clearRevealedEvent } = actions
  useEventListGlobalKeyboardShortcut(selectedIds, actions)
  const editor = useEventListEditor()
  const { onContextMenu, menuProps } = useContextMenu()
  const [canCopy, setCanCopy] = useState(false)
  const listRef = useListRef(null)
  const revealedIndex =
    revealedEvent === null
      ? -1
      : items.findIndex((i) => i.id === revealedEvent.id)
  const isCellRevealed = revealedEvent !== null && revealedEvent.focus !== null

  // The row of a new event only exists, and can take the focus, on the screen
  useEffect(() => {
    if (revealedIndex >= 0) {
      listRef.current?.scrollToRow({ index: revealedIndex })
      if (!isCellRevealed) {
        clearRevealedEvent()
      }
    }
  }, [listRef, revealedIndex, isCellRevealed, clearRevealedEvent])

  const onMouseDownItem = (e: React.MouseEvent, id: number) => {
    const isInput = e.target instanceof HTMLInputElement
    // onContextMenuItem handles the right button, which is also Ctrl on a Mac
    if (e.button !== 0 || (e.ctrlKey && !e.shiftKey)) {
      e.preventDefault()
      return
    }
    if (e.shiftKey) {
      // Shift selects text in the cell that is typed into
      if (e.target === document.activeElement) {
        return
      }
      selectRangeTo(id, getFocusedEventId())
    } else if (isInput) {
      return
    } else {
      select([id])
    }
    e.preventDefault()
    focusList()
  }

  const onContextMenuItem = (e: React.MouseEvent, id: number) => {
    const ids = selectedIds.includes(id) ? selectedIds : [id]
    // Leaving a cell keeps what is typed
    focusList()
    select(ids)
    setCanCopy(editor.getCopyableIds(ids).length > 0)
    onContextMenu(e)
  }

  const onFocus = (e: React.FocusEvent) => {
    // A cell that is typed into has the highlight instead
    if (e.target instanceof HTMLInputElement) {
      select([])
    }
  }

  const onBlur = (e: React.FocusEvent) => {
    const list = containerRef.current
    const next = e.relatedTarget
    const isLeaving =
      // a menu of the list is a child of it for React
      list?.contains(e.target) &&
      !list.contains(next) &&
      !menuProps.isOpen &&
      next?.closest("[role=menu]") == null &&
      // otherwise the window loses the focus
      document.hasFocus()
    if (isLeaving) {
      select([])
    }
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Insert" && e.target instanceof HTMLInputElement) {
      const id = getFocusedEventId()
      // Leaving the cell keeps what is typed, so that it is copied too
      e.target.blur()
      if (id !== null) {
        actions.duplicateEvents([id])
      }
    } else if (!isEventListFocused()) {
      return
    } else if (e.key === "Insert") {
      actions.duplicateEvents(selectedIds)
    } else if (e.key === "Delete" || e.key === "Backspace") {
      actions.removeEvents(selectedIds)
    } else {
      return
    }
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    <Container
      ref={containerRef}
      tabIndex={-1}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
      {...{ [EVENT_LIST_ATTRIBUTE]: true }}
    >
      <Header>
        <Row>
          <Cell>
            <Localized name="tick" />
          </Cell>
          <EventHeaderCell>
            <Localized name="event" />
            <AddEventMenu
              addEvent={actions.addEvent}
              selectedEventId={selectedIds[0] ?? null}
            />
          </EventHeaderCell>
          <Cell>
            <Localized name="event-number" />
          </Cell>
          <Cell>
            <Localized name="duration" />
          </Cell>
          <Cell>
            <Localized name="value" />
          </Cell>
        </Row>
      </Header>
      <List
        listRef={listRef}
        rowComponent={ItemRenderer}
        rowCount={items.length}
        rowHeight={ROW_HEIGHT}
        rowProps={{
          items,
          selectedIds,
          revealedEvent,
          clearRevealedEvent,
          onMouseDownItem,
          onContextMenuItem,
        }}
      >
        <EventListPlayhead items={items} rowHeight={ROW_HEIGHT} />
      </List>
      <EventListContextMenu
        {...menuProps}
        canCopy={canCopy}
        onCut={() => actions.cutEvents(selectedIds)}
        onCopy={() => actions.copyEvents(selectedIds)}
        onPaste={() => actions.pasteEvents(selectedIds[0] ?? null)}
        onDuplicate={() => actions.duplicateEvents(selectedIds)}
        onDelete={() => actions.removeEvents(selectedIds)}
      />
    </Container>
  )
}

type ItemRendererProps = Pick<
  ReturnType<typeof useEventListActions>,
  "revealedEvent" | "clearRevealedEvent"
> & {
  items: readonly EventListItemData[]
  selectedIds: readonly number[]
  onMouseDownItem: (e: React.MouseEvent, id: number) => void
  onContextMenuItem: (e: React.MouseEvent, id: number) => void
}

const ItemRenderer = ({
  index,
  style,
  items,
  selectedIds,
  revealedEvent,
  clearRevealedEvent,
  onMouseDownItem,
  onContextMenuItem,
}: RowComponentProps<ItemRendererProps>) => {
  const item = items[index]
  return (
    <EventListItem
      style={style}
      item={item}
      key={item.id}
      isSelected={selectedIds.includes(item.id)}
      initialFocus={
        revealedEvent?.id === item.id
          ? (revealedEvent.focus ?? undefined)
          : undefined
      }
      onInitialFocus={clearRevealedEvent}
      onMouseDown={onMouseDownItem}
      onContextMenu={onContextMenuItem}
    />
  )
}

export default EventList
