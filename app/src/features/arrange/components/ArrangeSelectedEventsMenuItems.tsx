import { MenuHotKey as HotKey, MenuDivider, MenuItem } from "@signal-app/ui"
import type { FC } from "react"
import { Localized } from "../../../localize/useLocalization"
import {
  useArrangeQuantizeSelection,
  useArrangeTransposeSelection,
} from "../hooks/arrangeView"
import { useArrangeHasSelectedEvents } from "../hooks/useArrangeHasSelectedEvents"
import { useArrangeView } from "../hooks/useArrangeView"

/** What changes the selected events, apart from the clipboard. */
export const ArrangeSelectedEventsMenuItems: FC = () => {
  const {
    setOpenTransposeDialog,
    setOpenVelocityDialog,
    setOpenHumanizeDialog,
  } = useArrangeView()
  const transposeSelection = useArrangeTransposeSelection()
  const quantizeSelection = useArrangeQuantizeSelection()
  const hasSelectedEvents = useArrangeHasSelectedEvents()

  return (
    <>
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
    </>
  )
}
