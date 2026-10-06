import type { FC } from "react"
import { ToolSelector } from "../../../../components/Toolbar/ToolSelector"
import { useTempoEditor } from "../../hooks/useTempoEditor"

export const TempoGraphToolSelector: FC = () => {
  "use memo"
  const { mouseMode, setMouseMode } = useTempoEditor()
  return <ToolSelector mouseMode={mouseMode} onSelect={setMouseMode} />
}
