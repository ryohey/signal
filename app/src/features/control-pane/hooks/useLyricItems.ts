import { useDerivedValue } from "../../../hooks/useDerivedValue"
import { useLyricsEditor } from "./useLyricsEditor"

// All items of the track, so scrolling does not compute them again
export function useLyricItems() {
  const { observeItems, getItems } = useLyricsEditor()
  return useDerivedValue(observeItems, getItems)
}
