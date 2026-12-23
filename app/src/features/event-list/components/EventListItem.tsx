import type { EventListItem as EventListItemData } from "@signal-app/event-list-editor"
import { isEqual } from "lodash-es"
import React, { type FC } from "react"
import { useHistory } from "../../../hooks/useHistory"
import { useEventListEditor } from "../hooks/useEventListEditor"
import { Cell, Row } from "./EventList"
import { EventListInput } from "./EventListInput"

interface EventListItemProps {
  item: EventListItemData
  style?: React.CSSProperties
  onClick?: (e: React.MouseEvent, item: EventListItemData) => void
}

const equalEventListItemProps = (
  a: EventListItemProps,
  b: EventListItemProps,
) =>
  isEqual(a.item, b.item) &&
  isEqual(a.style, b.style) &&
  a.onClick === b.onClick

export const EventListItem: FC<EventListItemProps> = React.memo(
  ({ item, style, onClick }) => {
    const editor = useEventListEditor()
    const { pushHistory } = useHistory()
    const { controller } = item

    const updateEvent = (update: Parameters<typeof editor.updateEvent>[1]) => {
      pushHistory()
      editor.updateEvent(item.id, update)
    }

    const onDelete = (target: EventListItemData) => {
      pushHistory()
      editor.removeEvent(target.id)
    }

    const onChangeTick = (input: string) => {
      const value = parseInt(input, 10)
      if (!Number.isNaN(value)) {
        updateEvent({ tick: Math.max(0, value) })
      }
    }

    const onChangeGate = (value: string) => {
      if (controller.gate === undefined) {
        return
      }
      const obj = controller.gate.update(value)
      if (obj !== null) {
        updateEvent(obj)
      }
    }

    const onChangeValue = (value: string) => {
      if (controller.value === undefined) {
        return
      }
      const obj = controller.value.update(value)
      if (obj !== null) {
        updateEvent(obj)
      }
    }

    return (
      <Row
        style={style}
        onClick={(e: React.MouseEvent) => onClick?.(e, item)}
        onKeyDown={(e: React.KeyboardEvent) => {
          if (
            e.target === e.currentTarget &&
            (e.key === "Delete" || e.key === "Backspace")
          ) {
            onDelete(item)
            e.stopPropagation()
          }
        }}
        tabIndex={-1}
      >
        <Cell>
          <EventListInput
            value={item.tick.toFixed(0)}
            type="number"
            onChange={onChangeTick}
          />
        </Cell>
        <Cell
          style={{
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
            overflow: "hidden",
          }}
        >
          {controller.name}
        </Cell>
        <Cell>
          {controller.gate !== undefined && (
            <EventListInput {...controller.gate} onChange={onChangeGate} />
          )}
        </Cell>
        <Cell>
          {controller.value !== undefined && (
            <EventListInput {...controller.value} onChange={onChangeValue} />
          )}
        </Cell>
      </Row>
    )
  },
  equalEventListItemProps,
)
