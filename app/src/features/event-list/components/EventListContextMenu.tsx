import {
  ContextMenu,
  ContextMenuHotKey,
  type ContextMenuProps,
  MenuItem,
} from "@signal-app/ui"
import { type FC, useRef } from "react"
import { Localized } from "../../../localize/useLocalization"

export interface EventListContextMenuProps extends ContextMenuProps {
  canDuplicate: boolean
  onDuplicate: () => void
}

export const EventListContextMenu: FC<EventListContextMenuProps> = ({
  canDuplicate,
  onDuplicate,
  ...props
}) => {
  const isDuplicated = useRef(false)

  return (
    <ContextMenu
      {...props}
      onCloseAutoFocus={(e) => {
        // The row of the copy takes the focus instead
        if (isDuplicated.current) {
          e.preventDefault()
        }
        isDuplicated.current = false
      }}
    >
      <MenuItem
        disabled={!canDuplicate}
        onClick={() => {
          isDuplicated.current = true
          onDuplicate()
        }}
      >
        <Localized name="duplicate-event" />
        <ContextMenuHotKey>Ins</ContextMenuHotKey>
      </MenuItem>
    </ContextMenu>
  )
}
