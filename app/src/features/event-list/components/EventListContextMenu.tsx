import {
  ContextMenu,
  type ContextMenuProps,
  ContextMenuHotKey as HotKey,
  MenuItem,
} from "@signal-app/ui"
import { type FC, useRef } from "react"
import { envString } from "../../../localize/envString"
import { Localized } from "../../../localize/useLocalization"

export interface EventListContextMenuProps extends ContextMenuProps {
  // Whether an event can be copied, and so also cut and duplicated
  canCopy: boolean
  onCut: () => void
  onCopy: () => void
  onPaste: () => void
  onDuplicate: () => void
  onDelete: () => void
}

export const EventListContextMenu: FC<EventListContextMenuProps> = ({
  canCopy,
  onCut,
  onCopy,
  onPaste,
  onDuplicate,
  onDelete,
  ...props
}) => {
  const isDuplicated = useRef(false)

  return (
    <ContextMenu
      {...props}
      onCloseAutoFocus={(e) => {
        // The new row takes the focus instead
        if (isDuplicated.current) {
          e.preventDefault()
        }
        isDuplicated.current = false
      }}
    >
      <MenuItem disabled={!canCopy} onClick={onCut}>
        <Localized name="cut" />
        <HotKey>{envString.cmdOrCtrl}+X</HotKey>
      </MenuItem>
      <MenuItem disabled={!canCopy} onClick={onCopy}>
        <Localized name="copy" />
        <HotKey>{envString.cmdOrCtrl}+C</HotKey>
      </MenuItem>
      <MenuItem onClick={onPaste}>
        <Localized name="paste" />
        <HotKey>{envString.cmdOrCtrl}+V</HotKey>
      </MenuItem>
      <MenuItem
        disabled={!canCopy}
        onClick={() => {
          isDuplicated.current = true
          onDuplicate()
        }}
      >
        <Localized name="duplicate" />
        <HotKey>Ins</HotKey>
      </MenuItem>
      <MenuItem onClick={onDelete}>
        <Localized name="delete" />
        <HotKey>Del</HotKey>
      </MenuItem>
    </ContextMenu>
  )
}
