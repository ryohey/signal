import styled from "@emotion/styled"
import type { EventListItem as EventListItemData } from "@signal-app/event-list-editor"
import { type FC, useEffect, useState } from "react"
import { List, type RowComponentProps, useListRef } from "react-window"
import { useContextMenu } from "../../../hooks/useContextMenu"
import { Localized } from "../../../localize/useLocalization"
import { EventListProvider } from "../context/EventListProvider"
import { useAddEvent } from "../hooks/useAddEvent"
import { useEventListEditor } from "../hooks/useEventListEditor"
import { useEventListItems } from "../hooks/useEventListItems"
import { AddEventMenu } from "./AddEventMenu"
import { EventListContextMenu } from "./EventListContextMenu"
import { EventListItem } from "./EventListItem"

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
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
  const { newEvent, clearNewEvent, addEvent, duplicateEvent } = useAddEvent()
  const editor = useEventListEditor()
  const { onContextMenu, menuProps } = useContextMenu()
  const [menuTarget, setMenuTarget] = useState<{
    id: number
    canDuplicate: boolean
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
    setMenuTarget({ id, canDuplicate: editor.canDuplicateEvent(id) })
    onContextMenu(e)
  }

  return (
    <Container>
      <Header>
        <Row>
          <Cell>
            <Localized name="tick" />
          </Cell>
          <EventHeaderCell>
            <Localized name="event" />
            <AddEventMenu addEvent={addEvent} />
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
        rowHeight={35}
        rowProps={{
          items,
          newEvent,
          clearNewEvent,
          duplicateEvent,
          onContextMenuItem,
        }}
      />
      <EventListContextMenu
        {...menuProps}
        canDuplicate={menuTarget?.canDuplicate ?? false}
        onDuplicate={() => {
          if (menuTarget !== null) {
            duplicateEvent(menuTarget.id)
          }
        }}
      />
    </Container>
  )
}

type ItemRendererProps = Pick<
  ReturnType<typeof useAddEvent>,
  "newEvent" | "clearNewEvent" | "duplicateEvent"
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
      onContextMenu={onContextMenuItem}
    />
  )
}

export default EventList
