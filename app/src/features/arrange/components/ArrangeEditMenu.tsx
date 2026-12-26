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
  useArrangeQuantizeSelection,
  useArrangeSelectAll,
  useArrangeTransposeSelection,
} from "../hooks/arrangeView"
import { useArrangeHasSelectedEvents } from "../hooks/useArrangeHasSelectedEvents"
import { useArrangeView } from "../hooks/useArrangeView"

export const ArrangeEditMenu: FC = () => {
  const {
    setOpenTransposeDialog,
    setOpenVelocityDialog,
    setOpenHumanizeDialog,
  } = useArrangeView()
  const cutSelection = useArrangeCutSelection()
  const copySelection = useArrangeCopySelection()
  const pasteSelection = useArrangePasteSelection()
  const deleteSelection = useArrangeDeleteSelection()
  const duplicateSelection = useArrangeDuplicateSelection()
  const selectAll = useArrangeSelectAll()
  const transposeSelection = useArrangeTransposeSelection()
  const quantizeSelection = useArrangeQuantizeSelection()
  const hasSelectedEvents = useArrangeHasSelectedEvents()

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

      <MenuItem
        onClick={() => transposeSelection(12)}
        disabled={!hasSelectedEvents}
      >
        <Localized name="one-octave-up" />
      </MenuItem>

      <MenuItem
        onClick={() => transposeSelection(-12)}
        disabled={!hasSelectedEvents}
      >
        <Localized name="one-octave-down" />
      </MenuItem>

      <MenuItem
        onClick={() => setOpenTransposeDialog(true)}
        disabled={!hasSelectedEvents}
      >
        <Localized name="transpose" />
        <HotKey>T</HotKey>
      </MenuItem>

      <MenuDivider />

      <MenuItem onClick={quantizeSelection} disabled={!hasSelectedEvents}>
        <Localized name="quantize" />
      </MenuItem>

      <MenuItem
        onClick={() => setOpenHumanizeDialog(true)}
        disabled={!hasSelectedEvents}
      >
        <Localized name="humanize" />
      </MenuItem>

      <MenuItem
        onClick={() => setOpenVelocityDialog(true)}
        disabled={!hasSelectedEvents}
      >
        <Localized name="velocity" />
      </MenuItem>
    </EditMenuPortal>
  )
}
