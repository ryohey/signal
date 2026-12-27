import { css } from "@emotion/react"
import { TouchButton } from "@signal-app/ui"
import CopyIcon from "mdi-react/ContentCopyIcon"
import DuplicateIcon from "mdi-react/ContentDuplicateIcon"
import DeleteIcon from "mdi-react/DeleteOutlineIcon"
import MoreIcon from "mdi-react/DotsHorizontalIcon"
import { type FC, useState } from "react"
import { Localized } from "../../localize/useLocalization"
import { EditSheet } from "./EditSheet"

const barStyle = css`
  position: absolute;
  left: 50%;
  bottom: 0.75rem;
  transform: translateX(-50%);
  width: max-content;
  display: flex;
  padding: 0.125rem 0.375rem;
  border-radius: 0.75rem;
  background: var(--color-background-secondary);
  border: 1px solid var(--color-popup-border);
  box-shadow: 0 0.5rem 1.5rem var(--color-shadow);
  z-index: 10;
`

export interface SelectionBarProps {
  onDelete: () => void
  onCopy: () => void
  onDuplicate: () => void
  onVelocity?: () => void
  /** The selected range has nothing in it, and only takes a paste. */
  isEmpty?: boolean
}

/** Floats over a selection made with a finger, in place of the right click. */
export const SelectionBar: FC<SelectionBarProps> = ({
  onDelete,
  onCopy,
  onDuplicate,
  onVelocity,
  isEmpty = false,
}) => {
  const [isSheetOpen, setSheetOpen] = useState(false)
  return (
    <div css={barStyle}>
      <TouchButton
        data-toolbar-action="delete"
        disabled={isEmpty}
        onClick={onDelete}
      >
        <DeleteIcon />
      </TouchButton>
      <TouchButton
        data-toolbar-action="copy"
        disabled={isEmpty}
        onClick={onCopy}
      >
        <CopyIcon />
      </TouchButton>
      <TouchButton
        data-toolbar-action="duplicate"
        disabled={isEmpty}
        onClick={onDuplicate}
      >
        <DuplicateIcon />
      </TouchButton>
      {onVelocity !== undefined && (
        <TouchButton
          data-toolbar-action="velocity"
          disabled={isEmpty}
          style={{ flexBasis: "auto", padding: "0 0.5rem" }}
          onClick={onVelocity}
        >
          <Localized name="velocity" />
        </TouchButton>
      )}
      <TouchButton
        data-toolbar-action="edit"
        onClick={() => setSheetOpen(true)}
      >
        <MoreIcon />
      </TouchButton>
      <EditSheet open={isSheetOpen} onOpenChange={setSheetOpen} />
    </div>
  )
}
