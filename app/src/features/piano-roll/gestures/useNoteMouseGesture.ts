import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { usePianoRoll } from "../hooks/usePianoRoll"
import { useDragScrollGesture } from "./useDragScrollGesture"
import { usePencilGesture } from "./usePencilGesture"
import { useSelectionGesture } from "./useSelectionGesture"

export const useNoteMouseGesture = (): PointerDownHandler<
  [],
  React.PointerEvent
> => {
  const { mouseMode } = usePianoRoll()
  const pencilGesture = usePencilGesture()
  const selectionGesture = useSelectionGesture()
  const currentGesture =
    mouseMode === "pencil" ? pencilGesture : selectionGesture
  const dragScrollAction = useDragScrollGesture()

  return (ev) => {
    const e = ev.nativeEvent
    // wheel drag to start scrolling
    const gesture =
      e.button === 1 || mouseMode === "hand" ? dragScrollAction : currentGesture
    gesture(e)
  }
}
