import type React from "react"
import { type FC, useState } from "react"
import { useContextMenu } from "../../../hooks/useContextMenu"
import { usePlayer, usePlayerLoop } from "../../../hooks/usePlayer"
import { RulerEditorProvider } from "../context/RulerEditorProvider"
import { useIncompleteMeasures } from "../hooks/useIncompleteMeasures"
import { useMoveTimeSignatureGesture } from "../hooks/useMoveTimeSignatureGesture"
import { useRuler } from "../hooks/useRuler"
import { useRulerBeats } from "../hooks/useRulerBeats"
import { useSelectTimeRangeGesture } from "../hooks/useSelectTimeRangeGesture"
import { useSetLoop } from "../hooks/useSetLoop"
import { useTimeRange } from "../hooks/useTimeRange"
import {
  type RulerTimeSignature,
  useTimeSignatures,
} from "../hooks/useTimeSignatures"
import { useUpdateTimeSignature } from "../hooks/useUpdateTimeSignature"
import { CanvasPianoRuler } from "./CanvasPianoRuler"
import { RulerContextMenu } from "./RulerContextMenu"
import { TimeSignatureDialog } from "./TimeSignatureDialog"

export interface PianoRulerProps {
  onPointerDown?: React.PointerEventHandler<HTMLCanvasElement>
  style?: React.CSSProperties
  className?: string
}

// null = closed
interface TimeSignatureDialogState {
  numerator: number
  denominator: number
}

const RulerContent: FC<PianoRulerProps> = ({
  onPointerDown,
  style,
  className,
}) => {
  const { onContextMenu, menuProps } = useContextMenu()
  const [timeSignatureDialogState, setTimeSignatureDialogState] =
    useState<TimeSignatureDialogState | null>(null)
  const [rightClickTick, setRightClickTick] = useState(0)
  const [rightClickExactTick, setRightClickExactTick] = useState(0)
  const { setPosition } = usePlayer()
  const { setLoopBegin, setLoopEnd } = useSetLoop()
  const loop = usePlayerLoop()
  const updateTimeSignature = useUpdateTimeSignature()
  const rulerBeats = useRulerBeats()
  const incompleteMeasures = useIncompleteMeasures()
  const {
    selectedTimeSignatureEventIds,
    selectTimeSignature,
    clearSelectedTimeSignature,
  } = useRuler()
  const timeSignatures = useTimeSignatures({ selectedTimeSignatureEventIds })
  const moveTimeSignatureGesture = useMoveTimeSignatureGesture({
    selectTimeSignature,
  })

  const {
    timeRange,
    selectTimeRange,
    clearTimeRange,
    isInTimeRange,
    deleteTimeRange,
  } = useTimeRange()
  const selectTimeRangeGesture = useSelectTimeRangeGesture({ selectTimeRange })

  const _onPointerDown: React.PointerEventHandler<HTMLCanvasElement> = (e) => {
    selectTimeRangeGesture(e)
    onPointerDown?.(e)
  }

  const onClickTimeSignature = (
    e: React.MouseEvent,
    timeSignature: RulerTimeSignature,
    tick: number,
    exactTick: number,
  ) => {
    if (e.detail === 2) {
      setTimeSignatureDialogState(timeSignature)
    } else {
      selectTimeSignature(timeSignature.id)
      setPosition(tick)
      if (e.button === 2) {
        setRightClickTick(tick)
        setRightClickExactTick(exactTick)
        onContextMenu(e)
      }
    }
  }

  const onClickRuler = (
    e: React.MouseEvent<HTMLCanvasElement>,
    tick: number,
  ) => {
    if (e.nativeEvent.ctrlKey) {
      setLoopBegin(tick)
    } else if (e.nativeEvent.altKey) {
      setLoopEnd(tick)
    } else {
      setPosition(tick)
    }
    clearSelectedTimeSignature()
    clearTimeRange()
  }

  const onRightClick = (
    e: React.MouseEvent<HTMLCanvasElement>,
    tick: number,
    exactTick: number,
  ) => {
    setRightClickTick(tick)
    setRightClickExactTick(exactTick)
    onContextMenu(e)
  }

  const onClickDeleteTime = () => {
    deleteTimeRange()
    // It may have been in the range
    clearSelectedTimeSignature()
  }

  const closeOpenTimeSignatureDialog = () => {
    setTimeSignatureDialogState(null)
  }

  const okTimeSignatureDialog = ({
    numerator,
    denominator,
  }: TimeSignatureDialogState) => {
    selectedTimeSignatureEventIds.forEach((id) => {
      updateTimeSignature(id, numerator, denominator)
    })
  }

  return (
    <>
      <CanvasPianoRuler
        loop={loop}
        rulerBeats={rulerBeats}
        incompleteMeasures={incompleteMeasures}
        timeSignatures={timeSignatures}
        timeRange={timeRange}
        onPointerDown={_onPointerDown}
        onPointerDownTimeSignature={moveTimeSignatureGesture}
        onClickTimeSignature={onClickTimeSignature}
        onClickRuler={onClickRuler}
        onRightClick={onRightClick}
        style={style}
        className={className}
      />
      <RulerContextMenu
        {...menuProps}
        tick={rightClickTick}
        exactTick={rightClickExactTick}
        canDeleteTime={isInTimeRange(rightClickExactTick)}
        onClickDeleteTime={onClickDeleteTime}
        selectedTimeSignatureEventIds={selectedTimeSignatureEventIds}
      />
      <TimeSignatureDialog
        open={timeSignatureDialogState != null}
        initialNumerator={timeSignatureDialogState?.numerator}
        initialDenominator={timeSignatureDialogState?.denominator}
        onClose={closeOpenTimeSignatureDialog}
        onClickOK={okTimeSignatureDialog}
      />
    </>
  )
}

export const Ruler: FC<PianoRulerProps> = (props) => (
  <RulerEditorProvider>
    <RulerContent {...props} />
  </RulerEditorProvider>
)
