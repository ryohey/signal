import type { EventListItem as EventListItemData } from "@signal-app/event-list-editor"
import { isEqual } from "lodash-es"
import React, { type FC } from "react"
import { useHistory } from "../../../hooks/useHistory"
import { EVENT_ID_ATTRIBUTE } from "../helpers/focus"
import type { EventListColumn } from "../hooks/useEventListActions"
import { useEventListEditor } from "../hooks/useEventListEditor"
import { EventListInput } from "./EventListInput"
import { Cell, Row } from "./EventListRow"

interface EventListItemProps {
  item: EventListItemData
  style?: React.CSSProperties
  isSelected?: boolean
  // The cell that takes the focus when the row appears
  initialFocus?: EventListColumn | undefined
  onInitialFocus?: () => void
  onMouseDown?: (e: React.MouseEvent, id: number) => void
  onContextMenu?: (e: React.MouseEvent, id: number) => void
}

const equalEventListItemProps = (
  a: EventListItemProps,
  b: EventListItemProps,
) =>
  isEqual(a.item, b.item) &&
  isEqual(a.style, b.style) &&
  a.isSelected === b.isSelected &&
  a.initialFocus === b.initialFocus &&
  a.onInitialFocus === b.onInitialFocus &&
  a.onMouseDown === b.onMouseDown &&
  a.onContextMenu === b.onContextMenu

export const EventListItem: FC<EventListItemProps> = React.memo(
  ({
    item,
    style,
    isSelected = false,
    initialFocus,
    onInitialFocus,
    onMouseDown,
    onContextMenu,
  }) => {
    const editor = useEventListEditor()
    const { pushHistory } = useHistory()
    const { controller } = item

    const updateEvent = (update: Parameters<typeof editor.updateEvent>[1]) => {
      pushHistory()
      editor.updateEvent(item.id, update)
    }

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
        style={style}
        data-selected={isSelected}
        {...{ [EVENT_ID_ATTRIBUTE]: item.id }}
        onMouseDown={(e: React.MouseEvent) => onMouseDown?.(e, item.id)}
        onContextMenu={(e: React.MouseEvent) => onContextMenu?.(e, item.id)}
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
