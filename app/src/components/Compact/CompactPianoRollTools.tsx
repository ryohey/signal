import { css } from "@emotion/react"
import { atom, useAtom } from "jotai"
import ChartBar from "mdi-react/ChartBarIcon"
import ContentCopy from "mdi-react/ContentCopyIcon"
import ContentDuplicate from "mdi-react/ContentDuplicateIcon"
import DeleteOutline from "mdi-react/DeleteOutlineIcon"
import DotsHorizontal from "mdi-react/DotsHorizontalIcon"
import React, { type FC, useState } from "react"
import { PianoRollToolSelector } from "../../features/piano-roll/components/toolbar/PianoRollToolSelector"
import {
  useCopySelection,
  useDeleteSelection,
  useDuplicateSelection,
} from "../../features/piano-roll/hooks/selection"
import { usePianoRoll } from "../../features/piano-roll/hooks/usePianoRoll"
import { usePianoRollVelocityDialog } from "../../features/piano-roll/hooks/usePianoRollVelocityDialog"
import { useIsLandscape } from "../../hooks/useIsCompact"
import { Localized } from "../../localize/useLocalization"
import { useEditMenuChildren } from "../Navigation/EditMenuPortal"
import { QuantizeSelector } from "../Toolbar/QuantizeSelector/QuantizeSelector"
import { CompactButton } from "./CompactButton"
import { Sheet } from "./Sheet"

export const isLaneOpenAtom = atom(false)

const toolsStyle = css`
  display: flex;
  align-items: center;

  > div > button {
    height: 2.5rem;
    min-width: 2.75rem;
    justify-content: center;
  }

  [popover] {
    inset: auto;
    top: auto;
    bottom: calc(anchor(top) + 1rem);
  }
`

const EditSheet: FC<{
  open: boolean
  onOpenChange: (open: boolean) => void
}> = (props) => {
  const entries = useEditMenuChildren()
  return (
    <Sheet {...props} title={<Localized name="edit" />}>
      <div
        css={css`
          li > div { display: none; }
        `}
      >
        {entries.map((e) => (
          <React.Fragment key={e.id}>{e.children}</React.Fragment>
        ))}
      </div>
    </Sheet>
  )
}

export const CompactPianoRollTools: FC = () => {
  const [isLaneOpen, setLaneOpen] = useAtom(isLaneOpenAtom)
  const [isEditOpen, setEditOpen] = useState(false)
  const isLandscape = useIsLandscape()
  return (
    <div
      css={toolsStyle}
      style={
        isLandscape
          ? {}
          : {
              height: "3rem",
              flexShrink: 0,
              padding: "0 0.75rem",
              justifyContent: "space-between",
              background: "var(--color-background)",
              borderTop: "1px solid var(--color-divider)",
            }
      }
    >
      <PianoRollToolSelector />
      <QuantizeSelector />
      <CompactButton
        id="compact-lane"
        selected={isLaneOpen}
        onClick={() => setLaneOpen((prev) => !prev)}
      >
        <ChartBar />
      </CompactButton>
      <CompactButton id="compact-edit" onClick={() => setEditOpen(true)}>
        <DotsHorizontal />
      </CompactButton>
      <EditSheet open={isEditOpen} onOpenChange={setEditOpen} />
    </div>
  )
}

const actionsStyle = css`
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

// Takes the place of the context menu and the Delete key
export const CompactSelectionActions: FC = () => {
  const { selectedNoteIds } = usePianoRoll()
  const { setOpen: setOpenVelocityDialog } = usePianoRollVelocityDialog()
  const deleteSelection = useDeleteSelection()
  const copySelection = useCopySelection()
  const duplicateSelection = useDuplicateSelection()

  if (selectedNoteIds.length === 0) {
    return null
  }
  return (
    <div css={actionsStyle} id="compact-actions">
      <CompactButton onClick={() => deleteSelection()}>
        <DeleteOutline />
      </CompactButton>
      <CompactButton onClick={() => copySelection()}>
        <ContentCopy />
      </CompactButton>
      <CompactButton onClick={() => duplicateSelection()}>
        <ContentDuplicate />
      </CompactButton>
      <CompactButton
        onClick={() => setOpenVelocityDialog(true)}
        style={{ padding: "0 0.5rem", fontSize: "0.8125rem" }}
      >
        <Localized name="velocity" />
      </CompactButton>
    </div>
  )
}
