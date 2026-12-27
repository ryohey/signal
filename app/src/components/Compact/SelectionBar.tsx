import { css } from "@emotion/react"
import { Sheet, TouchButton } from "@signal-app/ui"
import CopyIcon from "mdi-react/ContentCopyIcon"
import CutIcon from "mdi-react/ContentCutIcon"
import DuplicateIcon from "mdi-react/ContentDuplicateIcon"
import PasteIcon from "mdi-react/ContentPasteIcon"
import DeleteIcon from "mdi-react/DeleteOutlineIcon"
import MoreIcon from "mdi-react/DotsHorizontalIcon"
import { type FC, type ReactNode, useState } from "react"
import { useLocalization } from "../../localize/useLocalization"

const barStyle = css`
  position: absolute;
  right: 0.25rem;
  bottom: 0.75rem;
  left: 0.25rem;
  width: fit-content;
  max-width: calc(100% - 0.5rem);
  margin: 0 auto;
  box-sizing: border-box;
  display: flex;
  padding: 0.125rem 0.375rem;
  border-radius: 0.75rem;
  background: var(--color-background-secondary);
  border: 1px solid var(--color-popup-border);
  box-shadow: 0 0.5rem 1.5rem var(--color-shadow);
  z-index: 10;
`

export interface SelectionBarProps {
  /** Without a selection, there is only something to paste. */
  hasSelection: boolean
  onCut: () => void
  onCopy: () => void
  onPaste: () => void
  onDuplicate: () => void
  onDelete: () => void
  /** Menu items for what has no button. */
  children?: ReactNode
}

/** Floats over the editor with the selection tool, in place of the right click. */
export const SelectionBar: FC<SelectionBarProps> = ({
  hasSelection,
  onCut,
  onCopy,
  onPaste,
  onDuplicate,
  onDelete,
  children,
}) => {
  const [isSheetOpen, setSheetOpen] = useState(false)
  const localized = useLocalization()

  const renderButton = (
    name: "cut" | "copy" | "paste" | "duplicate" | "delete",
    icon: ReactNode,
    onClick: () => void,
  ) => (
    <TouchButton
      data-toolbar-action={name}
      aria-label={localized[name]}
      disabled={!hasSelection && name !== "paste"}
      onClick={onClick}
    >
      {icon}
    </TouchButton>
  )

  return (
    <div css={barStyle}>
      {renderButton("cut", <CutIcon />, onCut)}
      {renderButton("copy", <CopyIcon />, onCopy)}
      {renderButton("paste", <PasteIcon />, onPaste)}
      {renderButton("duplicate", <DuplicateIcon />, onDuplicate)}
      {renderButton("delete", <DeleteIcon />, onDelete)}
      {children !== undefined && (
        <>
          <TouchButton
            data-toolbar-action="edit"
            aria-label={localized.edit}
            disabled={!hasSelection}
            onClick={() => setSheetOpen(true)}
          >
            <MoreIcon />
          </TouchButton>
          <Sheet
            open={isSheetOpen}
            onOpenChange={setSheetOpen}
            title={localized.edit}
            isTitleHidden
          >
            {children}
          </Sheet>
        </>
      )}
    </div>
  )
}
