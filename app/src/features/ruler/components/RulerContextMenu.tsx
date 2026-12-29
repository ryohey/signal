import type { TimeUnit } from "@signal-app/ruler-editor"
import {
  ContextMenu,
  type ContextMenuProps,
  ContextMenuHotKey as HotKey,
  MenuItem,
} from "@signal-app/ui"
import { type FC, useState } from "react"
import { useHistory } from "../../../hooks/useHistory"
import { envString } from "../../../localize/envString"
import { Localized } from "../../../localize/useLocalization"
import { useAddTimeSignature } from "../hooks/useAddTimeSignature"
import { useRulerEditor } from "../hooks/useRulerEditor"
import { useSetLoop } from "../hooks/useSetLoop"
import { InsertTimeDialog } from "./InsertTimeDialog"
import { TimeSignatureDialog } from "./TimeSignatureDialog"

export interface RulerContextMenuProps extends ContextMenuProps {
  // On the grid
  tick: number
  // Where the pointer was, to tell which measure was clicked
  exactTick: number
  selectedTimeSignatureEventIds: Set<number>
  // Whether the pointer was in the selected range of time
  isInTimeRange: boolean
  onInsertTimeRange: () => void
  onDeleteTimeRange: () => void
}

export const RulerContextMenu: FC<RulerContextMenuProps> = ({
  tick,
  exactTick,
  selectedTimeSignatureEventIds,
  isInTimeRange,
  onInsertTimeRange,
  onDeleteTimeRange,
  ...props
}) => {
  const { setLoopBegin, setLoopEnd } = useSetLoop()
  const {
    insertTime,
    removeTimeSignatures,
    getIncompleteMeasureAt,
    completeMeasureAt,
    deleteIncompleteMeasureAt,
  } = useRulerEditor()
  const { pushHistory } = useHistory()
  const addTimeSignature = useAddTimeSignature()
  const [isOpenTimeSignatureDialog, setOpenTimeSignatureDialog] =
    useState(false)
  const [isOpenInsertTimeDialog, setOpenInsertTimeDialog] = useState(false)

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

  const onClickInsertTime = () => {
    if (isInTimeRange) {
      onInsertTimeRange()
    } else {
      setOpenInsertTimeDialog(true)
    }
  }

  const _insertTime = (amount: number, unit: TimeUnit) => {
    pushHistory()
    insertTime(tick, amount, unit)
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
        <MenuItem onClick={onClickInsertTime}>
          <Localized name="insert-time" />
        </MenuItem>
        <MenuItem onClick={onDeleteTimeRange} disabled={!isInTimeRange}>
          <Localized name="delete-time" />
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
      <InsertTimeDialog
        open={isOpenInsertTimeDialog}
        onClose={() => setOpenInsertTimeDialog(false)}
        onClickOK={_insertTime}
      />
    </>
  )
}
