import { GLFallback, HitArea } from "@ryohey/webgl-react"
import React, { type FC } from "react"
import { useIsCompact } from "../../../../hooks/useIsCompact"
import { useSettings } from "../../../setting/hooks/useSettings"
import { useAddNoteToSelectionGesture } from "../../gestures/useAddNoteToSelectionGesture"
import {
  useDragNoteCenterGesture,
  useDragNoteLeftGesture,
  useDragNoteRightGesture,
} from "../../gestures/useDragNoteEdgeGesture"
import { useRemoveNoteFromSelectionGesture } from "../../gestures/useRemoveNoteFromSelectionGesture"
import {
  getEdgeSize,
  getTouchedPosition,
  type HorizontalPosition,
} from "../../helpers/edge"
import { useIsRhythmTrack } from "../../hooks/useIsRhythmTrack"
import { useNoteColor } from "../../hooks/useNoteColor"
import { useNoteCoordTransform } from "../../hooks/useNoteCoordTransform"
import { type PianoNoteItem, useNotes } from "../../hooks/useNotes"
import { usePianoRoll } from "../../hooks/usePianoRoll"
import { usePianoRollEditor } from "../../hooks/usePianoRollEditor"
import { LegacyNotes } from "./legacy/LegacyNotes"
import { NoteCircles } from "./NoteCircles"
import { NoteLabels } from "./NoteLabels"
import { NoteRectangles } from "./NoteRectangles"

export interface NotesProps {
  zIndex: number
}

export const Notes: FC<NotesProps> = (props) => {
  const { mouseMode } = usePianoRoll()
  const isCompact = useIsCompact()
  const notes = useNotes()

  return (
    <>
      <NotesContent notes={notes} {...props} />
      {/* useFindNote takes their place on a phone */}
      {mouseMode === "pencil" && !isCompact && (
        <NoteHitAreas notes={notes} zIndex={props.zIndex} />
      )}
    </>
  )
}

interface NotesContentProps extends NotesProps {
  notes: PianoNoteItem[]
}

export const NotesContent: FC<NotesContentProps> = (props) => {
  return <GLFallback component={_Notes} fallback={LegacyNotes} {...props} />
}

const _Notes: FC<NotesContentProps> = ({ zIndex, notes }) => {
  "use memo"
  const isRhythmTrack = useIsRhythmTrack()
  const { borderColor, inactiveColor, activeColor, selectedColor } =
    useNoteColor()
  const { showNoteLabels } = useSettings()

  return (
    <>
      {isRhythmTrack && (
        <NoteCircles
          strokeColor={borderColor}
          rects={notes}
          inactiveColor={inactiveColor}
          activeColor={activeColor}
          selectedColor={selectedColor}
          zIndex={zIndex}
        />
      )}
      {!isRhythmTrack && (
        <>
          <NoteRectangles
            strokeColor={borderColor}
            inactiveColor={inactiveColor}
            activeColor={activeColor}
            selectedColor={selectedColor}
            rects={notes}
            zIndex={zIndex + 0.1}
          />
          {showNoteLabels && <NoteLabels rects={notes} zIndex={zIndex + 0.2} />}
        </>
      )}
    </>
  )
}

const NoteHitAreas: FC<NotesContentProps> = ({ zIndex, notes }) => {
  const { selectedNoteIds } = usePianoRoll()
  const { removeNote } = usePianoRollEditor()
  const dragNoteCenterGesture = useDragNoteCenterGesture()
  const dragNoteLeftGesture = useDragNoteLeftGesture()
  const dragNoteRightGesture = useDragNoteRightGesture()
  const { getLocal } = useNoteCoordTransform()
  const removeNoteFromSelectionGesture = useRemoveNoteFromSelectionGesture()
  const addNoteToSelectionGesture = useAddNoteToSelectionGesture()

  const onPointerDown = (
    e: PointerEvent,
    item: PianoNoteItem,
    position: HorizontalPosition,
  ) => {
    e.stopPropagation()

    if (e.button !== 0) {
      return
    }

    if (e.shiftKey) {
      if (selectedNoteIds.includes(item.id)) {
        removeNoteFromSelectionGesture(e, item.id)
      } else {
        addNoteToSelectionGesture(e, item.id)
      }
      return
    }

    const pressedPosition =
      e.pointerType === "touch"
        ? getTouchedPosition(item, getLocal(e).x)
        : position

    switch (pressedPosition) {
      case "center":
        return dragNoteCenterGesture(e, item)
      case "left":
        return dragNoteLeftGesture(e, item)
      case "right":
        return dragNoteRightGesture(e, item)
    }
  }

  const onMouseDown = (e: MouseEvent, item: PianoNoteItem) => {
    e.stopPropagation()

    if (e.button === 2) {
      removeNote(item.id)
    }
  }

  const onMouseMove = (e: MouseEvent, item: PianoNoteItem) => {
    // Right click to remove note while dragging
    if (e.buttons === 2) {
      e.stopPropagation()
      removeNote(item.id)
    }
  }

  return (
    <>
      {notes.flatMap((note) => (
        <NoteHitArea
          key={note.id}
          note={note}
          zIndex={zIndex}
          onPointerDown={onPointerDown}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
        />
      ))}
    </>
  )
}

const NoteHitArea = React.memo(
  ({
    note,
    zIndex,
    onPointerDown,
    onMouseDown,
    onMouseMove,
  }: {
    note: PianoNoteItem
    zIndex: number
    onPointerDown: (
      e: PointerEvent,
      item: PianoNoteItem,
      position: HorizontalPosition,
    ) => void
    onMouseDown: (e: MouseEvent, item: PianoNoteItem) => void
    onMouseMove?: (e: MouseEvent, item: PianoNoteItem) => void
  }) => {
    const edgeSize = getEdgeSize(note)
    const leftEdgeBounds = {
      x: note.x,
      y: note.y,
      width: edgeSize,
      height: note.height,
    }
    const rightEdgeBounds = {
      x: note.x + note.width - edgeSize,
      y: note.y,
      width: edgeSize,
      height: note.height,
    }
    const centerBounds = {
      x: note.x + edgeSize,
      y: note.y,
      width: note.width - edgeSize * 2,
      height: note.height,
    }
    const onPointerDownLeft = (e: PointerEvent) =>
      onPointerDown(e, note, "left")
    const onPointerDownCenter = (e: PointerEvent) =>
      onPointerDown(e, note, "center")
    const onPointerDownRight = (e: PointerEvent) =>
      onPointerDown(e, note, "right")
    const onMouseDownAll = (e: MouseEvent) => onMouseDown(e, note)
    const onMouseMoveAll = (e: MouseEvent) => {
      onMouseMove?.(e, note)
    }
    return (
      <>
        {/* left edge */}
        <HitArea
          key={note.id + "-left"}
          bounds={leftEdgeBounds}
          cursor="w-resize"
          zIndex={zIndex}
          onPointerDown={onPointerDownLeft}
          onMouseDown={onMouseDownAll}
          onMouseMove={onMouseMoveAll}
        />
        {/* center */}
        <HitArea
          key={note.id + "-center"}
          bounds={centerBounds}
          cursor="move"
          zIndex={zIndex}
          onPointerDown={onPointerDownCenter}
          onMouseDown={onMouseDownAll}
          onMouseMove={onMouseMoveAll}
        />
        {/* right edge */}
        <HitArea
          key={note.id + "-right"}
          bounds={rightEdgeBounds}
          cursor="e-resize"
          zIndex={zIndex}
          onPointerDown={onPointerDownRight}
          onMouseDown={onMouseDownAll}
          onMouseMove={onMouseMoveAll}
        />
      </>
    )
  },
)
