import { useTheme } from "@emotion/react"
import { Transform } from "@ryohey/webgl-react"
import { isEventInRange, Range } from "@signal-app/core"
import { Point } from "@signal-app/geometry"
import type { PointerEventHandler } from "react"
import { GLCanvas } from "../../../../components/GLCanvas/GLCanvas"
import { Beats } from "../../../../components/GLNodes/Beats"
import { PlaybackCursor } from "../../../../components/PlaybackCursor"
import { matrixFromTranslation } from "../../../../helpers/matrix"
import { getOffsetPos } from "../../../../helpers/mouseEvent"
import { useBeats } from "../../../../hooks/useBeats"
import { useContextMenu } from "../../../../hooks/useContextMenu"
import { useTickScroll } from "../../../../hooks/useTickScroll"
import { usePianoRollTool } from "../../../piano-roll/hooks/usePianoRollTool"
import { ControlCoordTransform } from "../../entities/ControlCoordTransform"
import { useCreateSelectionGesture } from "../../gestures/useCreateSelectionGesture"
import { curveEasings, useCurveGesture } from "../../gestures/useCurveGesture"
import { usePencilGesture } from "../../gestures/usePencilGesture"
import { useControlPane } from "../../hooks/useControlPane"
import { useControlValueEvents } from "../../hooks/useControlValueEvents"
import { ControlSelectionContextMenu } from "../ControlSelectionContextMenu"
import { ControlLineGraphItems } from "./ControlLineGraphItems"
import { DragPreview } from "./DragPreview"
import { LineGraphSelection } from "./LineGraphSelection"

export interface LineGraphCanvasProps {
  width: number
  height: number
  maxValue: number
  lineWidth?: number
  circleRadius?: number
}

export const LineGraphCanvas = ({
  width,
  height,
  maxValue,
  lineWidth = 2,
  circleRadius = 4,
}: LineGraphCanvasProps) => {
  const events = useControlValueEvents()
  const tool = usePianoRollTool()
  const { controlPencilMode, controlCurveType } = useControlPane()
  const beats = useBeats()
  const theme = useTheme()
  const { transform: tickTransform, scrollLeft } = useTickScroll()
  const effectiveCurveType =
    controlPencilMode === "line" ? "linear" : controlCurveType
  const handlePencilPointerDown = usePencilGesture()
  const { gesture: curveGesture, curveDragState } =
    useCurveGesture(effectiveCurveType)
  const createSelectionGesture = useCreateSelectionGesture()
  const { onContextMenu, menuProps } = useContextMenu()

  const isLineMode =
    controlPencilMode === "line" || controlPencilMode === "curve"

  const cursor =
    tool !== "pencil"
      ? "auto"
      : isLineMode
        ? "crosshair"
        : `url("./cursor-pencil.svg") 0 20, pointer`

  const controlTransform = new ControlCoordTransform(
    tickTransform,
    maxValue,
    height,
    lineWidth,
  )

  const items = events.map((e) => ({
    id: e.id,
    ...controlTransform.toPosition(e.tick, e.value),
  }))

  const scrollXMatrix = matrixFromTranslation(-Math.floor(scrollLeft), 0)

  const getLocal = (e: PointerEvent): Point =>
    Point.add(getOffsetPos(e), { x: scrollLeft, y: 0 })

  const pencilPointerDown: PointerEventHandler = (ev) => {
    if (ev.button !== 0) {
      return
    }
    const local = getLocal(ev.nativeEvent)
    handlePencilPointerDown(ev.nativeEvent, local, controlTransform)
  }

  const curvePointerDown: PointerEventHandler = (ev) => {
    if (ev.button !== 0) {
      return
    }
    const local = getLocal(ev.nativeEvent)
    curveGesture(ev.nativeEvent, local, controlTransform)
  }

  const selectionPointerDown: PointerEventHandler = (ev) => {
    const local = getLocal(ev.nativeEvent)

    createSelectionGesture(ev.nativeEvent, local, controlTransform, (s) =>
      events
        .filter(isEventInRange(Range.create(s.fromTick, s.toTick)))
        .map((e) => e.id),
    )
  }

  const onPointerDown =
    tool !== "pencil"
      ? selectionPointerDown
      : isLineMode
        ? curvePointerDown
        : pencilPointerDown

  return (
    <>
      <div style={{ position: "relative" }}>
        <GLCanvas
          width={width}
          height={height}
          onPointerDown={onPointerDown}
          onContextMenu={onContextMenu}
          style={{ backgroundColor: theme.editorBackgroundColor }}
          cursor={cursor}
        >
          <Transform matrix={scrollXMatrix}>
            <Beats height={height} beats={beats} zIndex={0} />
            <ControlLineGraphItems
              width={width}
              items={items}
              lineWidth={lineWidth}
              circleRadius={circleRadius}
              zIndex={1}
              controlTransform={controlTransform}
            />
            <LineGraphSelection zIndex={2} transform={controlTransform} />
          </Transform>
        </GLCanvas>
        <PlaybackCursor width={width} height={height} />
        {curveDragState !== null &&
          (controlPencilMode === "line" || controlPencilMode === "curve") && (
            <DragPreview
              start={curveDragState.start}
              end={curveDragState.end}
              scrollLeft={scrollLeft}
              width={width}
              height={height}
              color={theme.themeColor}
              easing={curveEasings[effectiveCurveType]}
            />
          )}
      </div>
      <ControlSelectionContextMenu {...menuProps} />
    </>
  )
}
