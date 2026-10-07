import type { MouseDownHandler } from "../../../gesture/MouseGesture"
import { usePianoRoll } from "../hooks/usePianoRoll"
import { useChangeToolGesture } from "./useChangeToolGesture"
import { useDragScrollGesture } from "./useDragScrollGesture"
import { usePencilGesture } from "./usePencilGesture"
import { useSelectionGesture } from "./useSelectionGesture"

export const useNoteMouseGesture = (): MouseDownHandler<
  [],
  React.MouseEvent
> => {
  "use memo"
  const { mouseMode } = usePianoRoll()
  const pencilGesture = usePencilGesture()
  const selectionGesture = useSelectionGesture()
  const currentGesture =
    mouseMode === "pencil" ? pencilGesture : selectionGesture
  const dragScrollAction = useDragScrollGesture()
  const changeToolAction = useChangeToolGesture()

  const getGestureForMouseDown = (e: MouseEvent) => {
    // Common Action

    // wheel drag to start scrolling
    if (e.button === 1) {
      return dragScrollAction
    }

    // Right Double-click
    if (e.button === 2 && e.detail % 2 === 0) {
      return changeToolAction
    }

    return currentGesture
  }

  return (ev) => {
    const e = ev.nativeEvent
    getGestureForMouseDown(e)(e)
  }
}
