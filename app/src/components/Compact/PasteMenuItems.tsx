import { MenuItem } from "@signal-app/ui"
import type { FC } from "react"
import { Localized } from "../../localize/useLocalization"

/** What a phone can edit without a selection. */
export const PasteMenuItems: FC<{
  onPaste: () => void
  onSelectAll: () => void
}> = ({ onPaste, onSelectAll }) => (
  <>
    <MenuItem onClick={onPaste}>
      <Localized name="paste" />
    </MenuItem>
    <MenuItem onClick={onSelectAll}>
      <Localized name="select-all" />
    </MenuItem>
  </>
)
