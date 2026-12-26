import { MenuHotKey as HotKey, MenuDivider, MenuItem } from "@signal-app/ui"
import type { FC } from "react"
import { EditMenuPortal } from "../../../components/Navigation/EditMenuPortal"
import { envString } from "../../../localize/envString"
import { Localized } from "../../../localize/useLocalization"
import {
  useCopyTempoSelection,
  useCutTempoSelection,
  useDeleteTempoSelection,
  useDuplicateTempoSelection,
  usePasteTempoSelection,
  useSelectAllTempoEvents,
} from "../hooks/tempo"
import { useTempoEditor } from "../hooks/useTempoEditor"

export const TempoEditMenu: FC = () => {
  const { selectedEventIds } = useTempoEditor()
  const cutSelection = useCutTempoSelection()
  const copySelection = useCopyTempoSelection()
  const pasteSelection = usePasteTempoSelection()
  const deleteSelection = useDeleteTempoSelection()
  const duplicateSelection = useDuplicateTempoSelection()
  const selectAll = useSelectAllTempoEvents()
  const anySelectedEvents = selectedEventIds.length > 0

  return (
    <EditMenuPortal>
      <MenuDivider />

      <MenuItem onClick={cutSelection} disabled={!anySelectedEvents}>
        <Localized name="cut" />
        <HotKey>{envString.cmdOrCtrl}+X</HotKey>
      </MenuItem>

      <MenuItem onClick={copySelection} disabled={!anySelectedEvents}>
        <Localized name="copy" />
        <HotKey>{envString.cmdOrCtrl}+C</HotKey>
      </MenuItem>

      <MenuItem onClick={() => pasteSelection()}>
        <Localized name="paste" />
        <HotKey>{envString.cmdOrCtrl}+V</HotKey>
      </MenuItem>

      <MenuItem onClick={deleteSelection} disabled={!anySelectedEvents}>
        <Localized name="delete" />
        <HotKey>Delete</HotKey>
      </MenuItem>

      <MenuItem onClick={duplicateSelection} disabled={!anySelectedEvents}>
        <Localized name="duplicate" />
        <HotKey>{envString.cmdOrCtrl}+D</HotKey>
      </MenuItem>

      <MenuDivider />

      <MenuItem onClick={selectAll}>
        <Localized name="select-all" />
        <HotKey>{envString.cmdOrCtrl}+A</HotKey>
      </MenuItem>
    </EditMenuPortal>
  )
}
