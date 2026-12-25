import {
  ContextMenu,
  type ContextMenuProps,
  MenuDivider,
  MenuItem,
} from "@signal-app/ui"
import { type FC, useState } from "react"
import { Localized } from "../../../../localize/useLocalization"
import { useSelectNotesOfPitch } from "../../hooks/selection"
import { usePianoRoll } from "../../hooks/usePianoRoll"
import { KeySignatureDialog } from "../dialogs/KeySignatureDialog"

export interface PianoKeysContextMenuProps extends ContextMenuProps {
  noteNumber: number
}

export const PianoKeysContextMenu: FC<PianoKeysContextMenuProps> = ({
  noteNumber,
  ...props
}) => {
  const selectNotesOfPitch = useSelectNotesOfPitch()
  const { keySignature, setKeySignature } = usePianoRoll()
  const [isKeySignatureDialogOpen, setKeySignatureDialogOpen] = useState(false)

  const onClickShowScale = () => {
    if (keySignature === null) {
      setKeySignature({
        scale: "major",
        key: 0,
      })
    }

    setKeySignatureDialogOpen(true)
  }

  const onClickHideScale = () => {
    setKeySignature(null)
  }

  return (
    <>
      <ContextMenu {...props}>
        <MenuItem onClick={() => selectNotesOfPitch(noteNumber)}>
          <Localized name="select-notes-of-pitch" />
        </MenuItem>
        <MenuDivider />
        <MenuItem onClick={onClickShowScale}>
          <Localized name="show-scale" />
        </MenuItem>
        <MenuItem onClick={onClickHideScale} disabled={keySignature === null}>
          <Localized name="hide-scale" />
        </MenuItem>
      </ContextMenu>
      <KeySignatureDialog
        open={isKeySignatureDialogOpen}
        onOpenChange={setKeySignatureDialogOpen}
      />
    </>
  )
}
