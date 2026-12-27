import { ToolSelector } from "../../../../components/Toolbar/ToolSelector"
import { useIsCompact } from "../../../../hooks/useIsCompact"
import { usePianoRoll } from "../../hooks/usePianoRoll"

export const PianoRollToolSelector = () => {
  const { mouseMode, setMouseMode } = usePianoRoll()
  const isCompact = useIsCompact()
  return (
    <ToolSelector
      showHand={isCompact}
      mouseMode={mouseMode}
      onSelect={setMouseMode}
    />
  )
}
