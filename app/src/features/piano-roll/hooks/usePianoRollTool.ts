import { useIsCompact } from "../../../hooks/useIsCompact"
import { type CompactTool, usePianoRoll } from "./usePianoRoll"

/** The tool in use. The phone layout has more tools and its own choice. */
export const usePianoRollTool = (): CompactTool => {
  const { mouseMode, compactTool } = usePianoRoll()
  return useIsCompact() ? compactTool : mouseMode
}
