import { MenuHotKey as HotKey, MenuDivider, MenuItem } from "@signal-app/ui"
import type { FC } from "react"
import { EditMenuPortal } from "../../../components/Navigation/EditMenuPortal"
import { envString } from "../../../localize/envString"
import { Localized } from "../../../localize/useLocalization"
import {
  useArrangeCopySelection,
  useArrangeCutSelection,
  useArrangeDeleteSelection,
  useArrangeDuplicateSelection,
  useArrangePasteSelection,
  useArrangeSelectAll,
} from "../hooks/arrangeView"
import { useArrangeHasSelectedEvents } from "../hooks/useArrangeHasSelectedEvents"
import { useArrangeSelectedEventsMenuItems } from "../hooks/useArrangeSelectedEventsMenuItems"

export const ArrangeEditMenu: FC = () => {
  const cutSelection = useArrangeCutSelection()
  const copySelection = useArrangeCopySelection()
  const pasteSelection = useArrangePasteSelection()
  const deleteSelection = useArrangeDeleteSelection()
  const duplicateSelection = useArrangeDuplicateSelection()
  const selectAll = useArrangeSelectAll()
  const hasSelectedEvents = useArrangeHasSelectedEvents()
  const selectedEventsMenuItems = useArrangeSelectedEventsMenuItems()

  return (
    <EditMenuPortal>
      <MenuDivider />

      <MenuItem onClick={cutSelection} disabled={!hasSelectedEvents}>
        <Localized name="cut" />
        <HotKey>{envString.cmdOrCtrl}+X</HotKey>
      </MenuItem>

      <MenuItem onClick={copySelection} disabled={!hasSelectedEvents}>
        <Localized name="copy" />
        <HotKey>{envString.cmdOrCtrl}+C</HotKey>
      </MenuItem>

      <MenuItem onClick={() => pasteSelection()}>
        <Localized name="paste" />
        <HotKey>{envString.cmdOrCtrl}+V</HotKey>
      </MenuItem>

      <MenuItem onClick={deleteSelection} disabled={!hasSelectedEvents}>
        <Localized name="delete" />
        <HotKey>Delete</HotKey>
      </MenuItem>

      <MenuItem onClick={duplicateSelection} disabled={!hasSelectedEvents}>
        <Localized name="duplicate" />
        <HotKey>{envString.cmdOrCtrl}+D</HotKey>
      </MenuItem>

      <MenuDivider />

      <MenuItem onClick={selectAll}>
        <Localized name="select-all" />
        <HotKey>{envString.cmdOrCtrl}+A</HotKey>
      </MenuItem>

      <MenuDivider />

      {selectedEventsMenuItems}
    </EditMenuPortal>
  )
}
