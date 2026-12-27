import { css } from "@emotion/react"
import { TouchButton } from "@signal-app/ui"
import { atom, useAtom } from "jotai"
import ResizeIcon from "mdi-react/ArrowExpandHorizontalIcon"
import LaneIcon from "mdi-react/ChartBarIcon"
import HandIcon from "mdi-react/PanIcon"
import type { FC, ReactNode } from "react"
import { CompactTools } from "../../../../components/Compact/CompactTools"
import { QuantizeSelector } from "../../../../components/Toolbar/QuantizeSelector/QuantizeSelector"
import { useIsLandscape } from "../../../../hooks/useIsCompact"
import PencilIcon from "../../../../images/icons/pencil.svg"
import SelectionIcon from "../../../../images/icons/selection.svg"
import { useIsRhythmTrack } from "../../hooks/useIsRhythmTrack"
import { type CompactTool, usePianoRoll } from "../../hooks/usePianoRoll"

// As high as the buttons next to it
const quantizeStyle = css`
  margin-left: 0.5rem;

  button {
    height: 2.5rem;
    min-width: 2.75rem;
    justify-content: center;
  }
`

const isLaneOpenAtom = atom(false)

/** Whether the lane below the notes is open on a phone. */
export const useIsLaneOpen = () => useAtom(isLaneOpenAtom)

/** The tools of the piano roll on a phone. */
export const PianoRollTools: FC = () => {
  const { compactTool, setCompactTool } = usePianoRoll()
  const [isLaneOpen, setLaneOpen] = useIsLaneOpen()
  const isRhythmTrack = useIsRhythmTrack()
  const isLandscape = useIsLandscape()

  const renderTool = (tool: CompactTool, icon: ReactNode, disabled = false) => (
    <TouchButton
      data-toolbar-action={tool}
      selected={compactTool === tool}
      disabled={disabled}
      style={{ flexShrink: isLandscape ? 1 : 0 }}
      onClick={() => setCompactTool(tool)}
    >
      {icon}
    </TouchButton>
  )

  return (
    <CompactTools>
      <div style={{ display: "flex" }}>
        {renderTool("hand", <HandIcon />)}
        {renderTool("pencil", <PencilIcon viewBox="16 16 96 96" />)}
        {/* Notes of drums have no length */}
        {renderTool("resize", <ResizeIcon />, isRhythmTrack)}
        {renderTool("selection", <SelectionIcon viewBox="16 16 96 96" />)}
      </div>
      <div css={quantizeStyle}>
        <QuantizeSelector side={isLandscape ? "bottom" : "top"} />
      </div>
      <TouchButton
        data-toolbar-action="lane"
        selected={isLaneOpen}
        onClick={() => setLaneOpen((prev) => !prev)}
      >
        <LaneIcon />
      </TouchButton>
    </CompactTools>
  )
}
