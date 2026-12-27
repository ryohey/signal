import { MenuHotKey as HotKey, Menu, MenuItem } from "@signal-app/ui"
import React, { type FC } from "react"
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

  return (
    <Menu trigger={trigger}>
      <MenuItem onClick={undo} disabled={!hasUndo}>
        <Localized name="undo" />
        <HotKey>{envString.cmdOrCtrl}+Z</HotKey>
      </MenuItem>

      <MenuItem onClick={redo} disabled={!hasRedo}>
        <Localized name="redo" />
        <HotKey>{envString.cmdOrCtrl}+Shift+Z</HotKey>
      </MenuItem>

      {editMenuChildren.map((entry) => (
        <React.Fragment key={entry.id}>{entry.children}</React.Fragment>
      ))}
    </Menu>
  )
}
