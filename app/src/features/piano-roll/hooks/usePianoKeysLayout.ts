import { Layout } from "../../../Constants"
import { useIsCompact } from "../../../hooks/useIsCompact"

/** The widths of the piano keys and of the names of drums next to them. */
export const usePianoKeysLayout = () =>
  useIsCompact()
    ? {
        keyWidth: Layout.compactKeyWidth,
        drumKeysWidth: Layout.compactDrumKeysWidth,
      }
    : { keyWidth: Layout.keyWidth, drumKeysWidth: Layout.drumKeysWidth }
