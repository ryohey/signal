import { HitArea } from "@ryohey/webgl-react"
import type { Rect } from "@signal-app/geometry"
import type { FC } from "react"
import { Selection } from "../../../../components/GLNodes/Selection"
import { Selection as SelectionEntity } from "../../entities/Selection"
import { useDragSelectionLeftEdgeGesture } from "../../gestures/useDragSelectionLeftEdgeGesture"
import { useDragSelectionRightEdgeGesture } from "../../gestures/useDragSelectionRightEdgeGesture"
import { useMoveSelectionGesture } from "../../gestures/useMoveSelectionGesture"
import {
  getEdgeSize,
  getTouchedPosition,
  type HorizontalPosition,
} from "../../helpers/edge"
import { useNoteCoordTransform } from "../../hooks/useNoteCoordTransform"
import { usePianoRoll } from "../../hooks/usePianoRoll"

export const NoteSelection: FC<{ zIndex: number }> = ({ zIndex }) => {
  const { transform } = useNoteCoordTransform()
  const { selection } = usePianoRoll()
  const selectionBounds =
    selection === null ? null : SelectionEntity.getBounds(selection, transform)

  if (selectionBounds === null) {
    return <></>
  }

  return <NoteSelectionContent rect={selectionBounds} zIndex={zIndex} />
}

const NoteSelectionContent: FC<{ rect: Rect; zIndex: number }> = ({
  rect,
  zIndex,
}) => {
  const { selectedNoteIds, activePane } = usePianoRoll()
  const { getLocal } = useNoteCoordTransform()
  const moveSelectionAction = useMoveSelectionGesture()
  const dragSelectionLeftEdgeAction = useDragSelectionLeftEdgeGesture()
  const dragSelectionRightEdgeAction = useDragSelectionRightEdgeGesture()

  const edgeSize = getEdgeSize(rect)
  const leftEdgeBounds: Rect = {
    x: rect.x,
    y: rect.y,
    width: edgeSize,
    height: rect.height,
  }
  const centerBounds: Rect = {
    x: rect.x + edgeSize,
    y: rect.y,
    width: rect.width - edgeSize * 2,
    height: rect.height,
  }
  const rightEdgeBounds: Rect = {
    x: rect.x + rect.width - edgeSize,
    y: rect.y,
    width: edgeSize,
    height: rect.height,
  }
  const onPointerDown = (e: PointerEvent, position: HorizontalPosition) => {
    e.stopPropagation()

    const pressedPosition =
      e.pointerType === "touch"
        ? getTouchedPosition(rect, getLocal(e).x)
        : position

    switch (pressedPosition) {
      case "left":
        return dragSelectionLeftEdgeAction(e, selectedNoteIds)
      case "center":
        return moveSelectionAction(e)
      case "right":
        return dragSelectionRightEdgeAction(e, selectedNoteIds)
    }
  }
  const onPointerDownLeft = (e: PointerEvent) => onPointerDown(e, "left")
  const onPointerDownCenter = (e: PointerEvent) => onPointerDown(e, "center")
  const onPointerDownRight = (e: PointerEvent) => onPointerDown(e, "right")
  // A right double-click only changes the tool outside of the selection
  const onMouseDown = (e: MouseEvent) => e.stopPropagation()

  return (
    <>
      <Selection
        rect={rect}
        zIndex={zIndex}
        isActive={activePane === "notes"}
      />
      {/* left edge */}
      <HitArea
        bounds={leftEdgeBounds}
        zIndex={zIndex}
        cursor="w-resize"
        onPointerDown={onPointerDownLeft}
        onMouseDown={onMouseDown}
      />
      {/* center */}
      <HitArea
        bounds={centerBounds}
        zIndex={zIndex}
        cursor="move"
        onPointerDown={onPointerDownCenter}
        onMouseDown={onMouseDown}
      />
      {/* right edge */}
      <HitArea
        bounds={rightEdgeBounds}
        zIndex={zIndex}
        cursor="e-resize"
        onPointerDown={onPointerDownRight}
        onMouseDown={onMouseDown}
      />
    </>
  )
}
