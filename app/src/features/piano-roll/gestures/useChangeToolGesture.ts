import type { MouseEvent } from "react"
import { usePianoRoll } from "../hooks/usePianoRoll"

// Handles `mousedown`, because pointer events do not count the clicks.
export const useChangeToolGesture = () => {
  const { toggleTool } = usePianoRoll()

  return (e: MouseEvent) => {
    // Right Double-click
    if (e.button === 2 && e.detail % 2 === 0) {
      toggleTool()
    }
  }
}
