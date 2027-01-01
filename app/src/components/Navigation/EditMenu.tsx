import { MenuHotKey as HotKey, Menu, MenuItem } from "@signal-app/ui"
import type { FC, ReactNode } from "react"
import { useHasRedo, useHasUndo, useHistory } from "../../hooks/useHistory"
import { envString } from "../../localize/envString"
import { Localized } from "../../localize/useLocalization"
import { EditMenuChildren } from "./EditMenuPortal"

export interface EditMenuProps {
  trigger: ReactNode
}

export const EditMenu: FC<EditMenuProps> = ({ trigger }) => {
  const { undo, redo } = useHistory()
  const hasUndo = useHasUndo()
  const hasRedo = useHasRedo()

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

      <EditMenuChildren />
    </Menu>
  )
}
