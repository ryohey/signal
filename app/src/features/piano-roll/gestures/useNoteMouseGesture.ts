import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { useIsCompact } from "../../../hooks/useIsCompact"
import { usePianoRollTool } from "../hooks/usePianoRollTool"
import { useDragScrollGesture } from "./useDragScrollGesture"
import { useDrawNoteGesture } from "./useDrawNoteGesture"
import { useExtendNoteGesture } from "./useExtendNoteGesture"
import { usePencilGesture } from "./usePencilGesture"
import { useSelectionGesture } from "./useSelectionGesture"

export const useNoteMouseGesture = (): PointerDownHandler<
  [],
  React.PointerEvent
> => {
  const tool = usePianoRollTool()
  const isCompact = useIsCompact()
  const pencilGesture = usePencilGesture()
  const selectionGesture = useSelectionGesture()
  const drawNoteGesture = useDrawNoteGesture()
  const extendNoteGesture = useExtendNoteGesture()
  const dragScrollAction = useDragScrollGesture()
  const currentGesture = {
    hand: dragScrollAction,
    pencil: isCompact ? drawNoteGesture : pencilGesture,
    resize: extendNoteGesture,
    selection: selectionGesture,
  }[tool]

  return (ev) => {
    const e = ev.nativeEvent
    // wheel drag to start scrolling
    const gesture = e.button === 1 ? dragScrollAction : currentGesture
    gesture(e)
  }
}
