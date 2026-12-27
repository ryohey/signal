import { TouchButton } from "@signal-app/ui"
import { atom, useAtom } from "jotai"
import LaneIcon from "mdi-react/ChartBarIcon"
import type { FC } from "react"
import { CompactQuantizeSelector } from "../../../../components/Compact/CompactQuantizeSelector"
import { CompactTools } from "../../../../components/Compact/CompactTools"
import { ToolButtons } from "../../../../components/Compact/ToolButtons"
import { useIsRhythmTrack } from "../../hooks/useIsRhythmTrack"
import { usePianoRoll } from "../../hooks/usePianoRoll"

const isLaneOpenAtom = atom(false)

/** Whether the lane below the notes is open on a phone. */
export const useIsLaneOpen = () => useAtom(isLaneOpenAtom)

/** The tools of the piano roll on a phone. */
export const PianoRollTools: FC = () => {
  const { compactTool, setCompactTool } = usePianoRoll()
  const [isLaneOpen, setLaneOpen] = useIsLaneOpen()
  const isRhythmTrack = useIsRhythmTrack()

  return (
    <>
      <CompactTools>
        <ToolButtons
          tools={["hand", "pencil", "resize", "selection"]}
          value={compactTool}
          onSelect={setCompactTool}
          // Notes of drums have no length
          disabledTools={isRhythmTrack ? ["resize"] : []}
        />
        <CompactQuantizeSelector />
      </CompactTools>
      <CompactTools slot="view">
        <TouchButton
          data-toolbar-action="lane"
          selected={isLaneOpen}
          onClick={() => setLaneOpen((prev) => !prev)}
        >
          <LaneIcon />
        </TouchButton>
      </CompactTools>
    </>
  )
}
