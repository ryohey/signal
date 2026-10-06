import {
  ContextMenu,
  type ContextMenuProps,
  ContextMenuHotKey as HotKey,
  MenuItem,
} from "@signal-app/ui"
import React, { type FC, useState } from "react"
import { usePlayer } from "../../../hooks/usePlayer"
import { envString } from "../../../localize/envString"
import { Localized } from "../../../localize/useLocalization"
import { useAddTimeSignature } from "../hooks/useAddTimeSignature"
import { useRulerEditor } from "../hooks/useRulerEditor"
import { TimeSignatureDialog } from "./TimeSignatureDialog"

export interface RulerContextMenuProps extends ContextMenuProps {
  tick: number
  selectedTimeSignatureEventIds: Set<number>
}

const _RulerContextMenu: FC<RulerContextMenuProps> = ({
  tick,
  selectedTimeSignatureEventIds,
  ...props
}) => {
  "use memo"
  const { setLoopBegin, setLoopEnd } = usePlayer()
  const { removeTimeSignatures } = useRulerEditor()
  const addTimeSignature = useAddTimeSignature()
  const [isOpenTimeSignatureDialog, setOpenTimeSignatureDialog] =
    useState(false)

  const isTimeSignatureSelected = selectedTimeSignatureEventIds.size > 0

  const onClickAddTimeSignature = () => {
    setOpenTimeSignatureDialog(true)
  }

  const onClickRemoveTimeSignature = () => {
    removeTimeSignatures(Array.from(selectedTimeSignatureEventIds))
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
      </ContextMenu>
      <TimeSignatureDialog
        open={isOpenTimeSignatureDialog}
        onClose={closeOpenTimeSignatureDialog}
        onClickOK={_addTimeSignature}
      />
    </>
  )
}

export const RulerContextMenu = React.memo(_RulerContextMenu)
