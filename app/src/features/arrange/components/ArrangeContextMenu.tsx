import {
  ContextMenu,
  type ContextMenuProps,
  ContextMenuHotKey as HotKey,
  MenuDivider,
  MenuItem,
} from "@signal-app/ui"
import type { FC } from "react"
import { SelectionContextItems } from "../../../components/SelectionMenuItems"
import { Localized } from "../../../localize/useLocalization"
import {
  useArrangeCopySelection,
  useArrangeDeleteSelection,
  useArrangeDuplicateSelection,
  useArrangePasteSelection,
  useArrangeTransposeSelection,
} from "../hooks/arrangeView"
import { useArrangeHasSelectedEvents } from "../hooks/useArrangeHasSelectedEvents"
import { useArrangeView } from "../hooks/useArrangeView"

export const ArrangeContextMenu: FC<ContextMenuProps> = (props) => {
  const {
    setOpenVelocityDialog,
    setOpenTransposeDialog,
    setOpenHumanizeDialog,
  } = useArrangeView()

  const arrangeCopySelection = useArrangeCopySelection()
  const arrangeDeleteSelection = useArrangeDeleteSelection()
  const arrangePasteSelection = useArrangePasteSelection()
  const arrangeDuplicateSelection = useArrangeDuplicateSelection()
  const arrangeTransposeSelection = useArrangeTransposeSelection()
  const hasSelectedEvents = useArrangeHasSelectedEvents()

  const onClickCut = () => {
    arrangeCopySelection()
    arrangeDeleteSelection()
  }

  return (
    <ContextMenu {...props}>
      <SelectionContextItems
        disabled={!hasSelectedEvents}
        cut={onClickCut}
        copy={arrangeCopySelection}
        paste={arrangePasteSelection}
        remove={arrangeDeleteSelection}
        duplicate={arrangeDuplicateSelection}
      />
      <MenuDivider />
      <MenuItem
        onClick={() => arrangeTransposeSelection(12)}
        disabled={!hasSelectedEvents}
      >
        <Localized name="one-octave-up" />
      </MenuItem>
      <MenuItem
        onClick={() => arrangeTransposeSelection(-12)}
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
    </ContextMenu>
  )
}
