import { MenuHotKey as HotKey, Menu, MenuItem } from "@signal-app/ui"
import React, { type FC, useState } from "react"
import { useHasRedo, useHasUndo, useHistory } from "../../hooks/useHistory"
import { envString } from "../../localize/envString"
import { Localized } from "../../localize/useLocalization"
import { useEditMenuChildren } from "./EditMenuPortal"

export interface EditMenuProps {
  trigger: React.ReactNode
}

export const EditMenu: FC<EditMenuProps> = ({ trigger }) => {
  const { undo, redo } = useHistory()
  const hasUndo = useHasUndo()
  const hasRedo = useHasRedo()
  const editMenuChildren = useEditMenuChildren()
  const [isOpen, setOpen] = useState(false)
  const close = () => setOpen(false)

  const onClickUndo = () => {
    close()
    undo()
  }

  const onClickRedo = () => {
    close()
    redo()
  }

  return (
    <Menu open={isOpen} onOpenChange={setOpen} trigger={trigger}>
      <MenuItem onClick={onClickUndo} disabled={!hasUndo}>
        <Localized name="undo" />
        <HotKey>{envString.cmdOrCtrl}+Z</HotKey>
      </MenuItem>

      <MenuItem onClick={onClickRedo} disabled={!hasRedo}>
        <Localized name="redo" />
        <HotKey>{envString.cmdOrCtrl}+Shift+Z</HotKey>
      </MenuItem>

      {editMenuChildren.map((entry) => (
        <React.Fragment key={entry.id}>{entry.children}</React.Fragment>
      ))}
    </Menu>
  )
}
