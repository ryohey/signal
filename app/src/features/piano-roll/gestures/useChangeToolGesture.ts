import type { MouseDownHandler } from "../../../gesture/MouseGesture"
import { usePianoRoll } from "../hooks/usePianoRoll"

export const useChangeToolGesture = (): MouseDownHandler => {
  "use memo"
  const { toggleTool } = usePianoRoll()
  return toggleTool
}
