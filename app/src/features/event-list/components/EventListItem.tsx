import type { EventListItem as EventListItemData } from "@signal-app/event-list-editor"
import { isEqual } from "lodash-es"
import React, { type FC, useEffect, useRef } from "react"
import { useHistory } from "../../../hooks/useHistory"
import { EVENT_ID_ATTRIBUTE } from "../helpers/focus"
import type { EventListFocus } from "../hooks/useEventListActions"
import { useEventListEditor } from "../hooks/useEventListEditor"
import { Cell, Row } from "./EventList"
import { EventListInput } from "./EventListInput"

interface EventListItemProps {
  item: EventListItemData
  style?: React.CSSProperties
  onClick?: (e: React.MouseEvent, item: EventListItemData) => void
  // What takes the focus when the row appears
  initialFocus?: EventListFocus | undefined
  onInitialFocus?: () => void
  onDuplicate?: (id: number) => void
  onDelete?: (id: number) => void
  onContextMenu?: (e: React.MouseEvent, id: number) => void
}

const equalEventListItemProps = (
  a: EventListItemProps,
  b: EventListItemProps,
) =>
  isEqual(a.item, b.item) &&
  isEqual(a.style, b.style) &&
  a.onClick === b.onClick &&
  a.initialFocus === b.initialFocus &&
  a.onInitialFocus === b.onInitialFocus &&
  a.onDuplicate === b.onDuplicate &&
  a.onDelete === b.onDelete &&
  a.onContextMenu === b.onContextMenu

export const EventListItem: FC<EventListItemProps> = React.memo(
  ({
    item,
    style,
    onClick,
    initialFocus,
    onInitialFocus,
    onDuplicate,
    onDelete,
    onContextMenu,
  }) => {
    const editor = useEventListEditor()
    const { pushHistory } = useHistory()
    const { controller } = item

    const updateEvent = (update: Parameters<typeof editor.updateEvent>[1]) => {
      pushHistory()
      editor.updateEvent(item.id, update)
    }

    const ref = useRef<HTMLDivElement>(null)
    useEffect(() => {
      if (initialFocus === "row") {
        ref.current?.focus()
        onInitialFocus?.()
      }
    }, [initialFocus, onInitialFocus])

    const onChangeTick = (input: string) => {
      const value = parseInt(input, 10)
      if (!Number.isNaN(value)) {
        updateEvent({ tick: Math.max(0, value) })
      }
    }

    const onChangeNumber = (value: string) => {
      if (controller.number === undefined) {
        return
      }
      const obj = controller.number.update(value)
      if (obj !== null) {
        updateEvent(obj)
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
        ref={ref}
        style={style}
        onClick={(e: React.MouseEvent) => onClick?.(e, item)}
        onContextMenu={(e: React.MouseEvent) => onContextMenu?.(e, item.id)}
        {...{ [EVENT_ID_ATTRIBUTE]: item.id }}
        onKeyDown={(e: React.KeyboardEvent) => {
          if (e.key === "Insert") {
            // Leaving the cell keeps what is typed, so that it is copied too
            if (e.target instanceof HTMLInputElement) {
              e.target.blur()
            }
            onDuplicate?.(item.id)
            e.preventDefault()
            e.stopPropagation()
          }
          if (
            e.target === e.currentTarget &&
            (e.key === "Delete" || e.key === "Backspace")
          ) {
            onDelete?.(item.id)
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
            autoFocus={initialFocus === "tick"}
            onAutoFocus={onInitialFocus}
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
          {controller.number !== undefined && (
            <EventListInput
              {...controller.number}
              onChange={onChangeNumber}
              autoFocus={initialFocus === "number"}
              onAutoFocus={onInitialFocus}
            />
          )}
        </Cell>
        <Cell>
          {controller.gate !== undefined && (
            <EventListInput {...controller.gate} onChange={onChangeGate} />
          )}
        </Cell>
        <Cell>
          {controller.value !== undefined && (
            <EventListInput
              {...controller.value}
              onChange={onChangeValue}
              autoFocus={initialFocus === "value"}
              onAutoFocus={onInitialFocus}
            />
          )}
        </Cell>
      </Row>
    )
  },
  equalEventListItemProps,
)
