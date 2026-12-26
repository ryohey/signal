import {
  ContextMenu,
  type ContextMenuProps,
  ContextMenuHotKey as HotKey,
  MenuItem,
} from "@signal-app/ui"
import { type FC, useState } from "react"
import { useHistory } from "../../../hooks/useHistory"
import { usePlayer } from "../../../hooks/usePlayer"
import { envString } from "../../../localize/envString"
import { Localized } from "../../../localize/useLocalization"
import { useAddTimeSignature } from "../hooks/useAddTimeSignature"
import { useRulerEditor } from "../hooks/useRulerEditor"
import { TimeSignatureDialog } from "./TimeSignatureDialog"

export interface RulerContextMenuProps extends ContextMenuProps {
  // On the grid
  tick: number
  // Where the pointer was, to tell which measure was clicked
  exactTick: number
  selectedTimeSignatureEventIds: Set<number>
}

export const RulerContextMenu: FC<RulerContextMenuProps> = ({
  tick,
  exactTick,
  selectedTimeSignatureEventIds,
  ...props
}) => {
  const { setLoopBegin, setLoopEnd } = usePlayer()
  const {
    removeTimeSignatures,
    getIncompleteMeasureAt,
    completeMeasureAt,
    deleteIncompleteMeasureAt,
  } = useRulerEditor()
  const { pushHistory } = useHistory()
  const addTimeSignature = useAddTimeSignature()
  const [isOpenTimeSignatureDialog, setOpenTimeSignatureDialog] =
    useState(false)

  const isTimeSignatureSelected = selectedTimeSignatureEventIds.size > 0

  const onClickAddTimeSignature = () => {
    setOpenTimeSignatureDialog(true)
  }

  const onClickRemoveTimeSignature = () => {
    pushHistory()
    removeTimeSignatures(Array.from(selectedTimeSignatureEventIds))
  }

  const isInIncompleteMeasure = getIncompleteMeasureAt(exactTick) !== undefined

  const onClickCompleteMeasure = () => {
    pushHistory()
    completeMeasureAt(exactTick)
  }

  const onClickDeleteIncompleteMeasure = () => {
    pushHistory()
    deleteIncompleteMeasureAt(exactTick)
  }

  const onClickSetLoopStart = () => {
    setLoopBegin(tick)
  }

  const onClickSetLoopEnd = () => {
    setLoopEnd(tick)
  }

  const closeOpenTimeSignatureDialog = () => {
    setOpenTimeSignatureDialog(false)
  }

  const _addTimeSignature = ({
    numerator,
    denominator,
  }: {
    numerator: number
    denominator: number
  }) => {
    addTimeSignature(tick, numerator, denominator)
  }

  return (
    <>
      <ContextMenu {...props}>
        <MenuItem onClick={onClickSetLoopStart}>
          <Localized name="set-loop-start" />
          <HotKey>{envString.cmdOrCtrl}+Click</HotKey>
        </MenuItem>
        <MenuItem onClick={onClickSetLoopEnd}>
          <Localized name="set-loop-end" />
          <HotKey>Alt+Click</HotKey>
        </MenuItem>
        <MenuItem onClick={onClickAddTimeSignature}>
          <Localized name="add-time-signature" />
        </MenuItem>
        <MenuItem
          onClick={onClickRemoveTimeSignature}
          disabled={!isTimeSignatureSelected}
        >
          <Localized name="remove-time-signature" />
        </MenuItem>
        {isInIncompleteMeasure && (
          <>
            <MenuItem onClick={onClickCompleteMeasure}>
              <Localized name="complete-measure" />
            </MenuItem>
            <MenuItem onClick={onClickDeleteIncompleteMeasure}>
              <Localized name="delete-incomplete-measure" />
            </MenuItem>
          </>
        )}
      </ContextMenu>
      <TimeSignatureDialog
        open={isOpenTimeSignatureDialog}
        onClose={closeOpenTimeSignatureDialog}
        onClickOK={_addTimeSignature}
      />
    </>
  )
}
