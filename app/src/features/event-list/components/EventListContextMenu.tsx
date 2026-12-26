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
  // Whether the event can be copied, and so also cut and duplicated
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
  const isFocusMoved = useRef(false)

  // The action moves the focus itself, for example to the row of a new event
  const movingFocus = (run: () => void) => () => {
    isFocusMoved.current = true
    run()
  }

  return (
    <ContextMenu
      {...props}
      onCloseAutoFocus={(e) => {
        if (isFocusMoved.current) {
          e.preventDefault()
        }
        isFocusMoved.current = false
      }}
    >
      <MenuItem disabled={!canCopy} onClick={movingFocus(onCut)}>
        <Localized name="cut" />
        <HotKey>{envString.cmdOrCtrl}+X</HotKey>
      </MenuItem>
      <MenuItem disabled={!canCopy} onClick={onCopy}>
        <Localized name="copy" />
        <HotKey>{envString.cmdOrCtrl}+C</HotKey>
      </MenuItem>
      <MenuItem onClick={movingFocus(onPaste)}>
        <Localized name="paste" />
        <HotKey>{envString.cmdOrCtrl}+V</HotKey>
      </MenuItem>
      <MenuItem disabled={!canCopy} onClick={movingFocus(onDuplicate)}>
        <Localized name="duplicate" />
        <HotKey>Ins</HotKey>
      </MenuItem>
      <MenuItem onClick={movingFocus(onDelete)}>
        <Localized name="delete" />
        <HotKey>Del</HotKey>
      </MenuItem>
    </ContextMenu>
  )
}
