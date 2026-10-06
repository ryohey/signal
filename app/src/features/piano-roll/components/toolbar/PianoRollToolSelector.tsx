import { ToolSelector } from "../../../../components/Toolbar/ToolSelector"
import { usePianoRoll } from "../../hooks/usePianoRoll"

export const PianoRollToolSelector = () => {
  "use memo"
  const { mouseMode, setMouseMode } = usePianoRoll()
  return <ToolSelector mouseMode={mouseMode} onSelect={setMouseMode} />
}
