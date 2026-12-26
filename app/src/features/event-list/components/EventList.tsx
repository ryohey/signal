import styled from "@emotion/styled"
import type { EventListItem as EventListItemData } from "@signal-app/event-list-editor"
import { type FC, useEffect, useRef, useState } from "react"
import { List, type RowComponentProps, useListRef } from "react-window"
import { useContextMenu } from "../../../hooks/useContextMenu"
import { Localized } from "../../../localize/useLocalization"
import { EventListProvider } from "../context/EventListProvider"
import { EVENT_LIST_ATTRIBUTE } from "../helpers/focus"
import { useEventListActions } from "../hooks/useEventListActions"
import { useEventListEditor } from "../hooks/useEventListEditor"
import { useEventListGlobalKeyboardShortcut } from "../hooks/useEventListGlobalKeyboardShortcut"
import { useEventListItems } from "../hooks/useEventListItems"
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
  outline: none;
  grid-template-columns: 5em 1fr 5em 5em 5em;

  &:focus {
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
  const actions = useEventListActions(focusList)
  const { newEvent, clearNewEvent, duplicateEvent, removeEvent } = actions
  useEventListGlobalKeyboardShortcut(actions)
  const editor = useEventListEditor()
  const { onContextMenu, menuProps } = useContextMenu()
  const [menuTarget, setMenuTarget] = useState<{
    id: number
    canCopy: boolean
  } | null>(null)
  const listRef = useListRef(null)
  const newEventIndex =
    newEvent === null ? -1 : items.findIndex((i) => i.id === newEvent.id)

  // The row of a new event only exists, and can take the focus, on the screen
  useEffect(() => {
    if (newEventIndex >= 0) {
      listRef.current?.scrollToRow({ index: newEventIndex })
    }
  }, [listRef, newEventIndex])

  const onContextMenuItem = (e: React.MouseEvent, id: number) => {
    setMenuTarget({ id, canCopy: editor.canCopyEvent(id) })
    onContextMenu(e)
  }

  const withMenuTarget = (run: (id: number) => void) => () => {
    if (menuTarget !== null) {
      focusList()
      run(menuTarget.id)
    }
  }

  return (
    <Container
      ref={containerRef}
      tabIndex={-1}
      {...{ [EVENT_LIST_ATTRIBUTE]: true }}
    >
      <Header>
        <Row>
          <Cell>
            <Localized name="tick" />
          </Cell>
          <EventHeaderCell>
            <Localized name="event" />
            <AddEventMenu addEvent={actions.addEvent} />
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
          newEvent,
          clearNewEvent,
          duplicateEvent,
          removeEvent,
          onContextMenuItem,
        }}
      >
        <EventListPlayhead items={items} rowHeight={ROW_HEIGHT} />
      </List>
      <EventListContextMenu
        {...menuProps}
        canCopy={menuTarget?.canCopy ?? false}
        onCut={withMenuTarget(actions.cutEvent)}
        onCopy={() => menuTarget !== null && actions.copyEvent(menuTarget.id)}
        onPaste={withMenuTarget(actions.pasteEvent)}
        onDuplicate={withMenuTarget(duplicateEvent)}
        onDelete={withMenuTarget(removeEvent)}
      />
    </Container>
  )
}

type ItemRendererProps = Pick<
  ReturnType<typeof useEventListActions>,
  "newEvent" | "clearNewEvent" | "duplicateEvent" | "removeEvent"
> & {
  items: readonly EventListItemData[]
  onContextMenuItem: (e: React.MouseEvent, id: number) => void
}

const ItemRenderer = ({
  index,
  style,
  items,
  newEvent,
  clearNewEvent,
  duplicateEvent,
  removeEvent,
  onContextMenuItem,
}: RowComponentProps<ItemRendererProps>) => {
  const item = items[index]
  return (
    <EventListItem
      style={style}
      item={item}
      key={item.id}
      initialFocus={newEvent?.id === item.id ? newEvent.focus : undefined}
      onInitialFocus={clearNewEvent}
      onDuplicate={duplicateEvent}
      onDelete={removeEvent}
      onContextMenu={onContextMenuItem}
    />
  )
}

export default EventList
