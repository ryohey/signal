import { ToolbarButton } from "@signal-app/ui"
import { type FC, useState } from "react"
import { useTrackPatch } from "../../../../hooks/useTrackPatch"
import { categoryEmojis, getCategoryIndex } from "../../../../midi/GM"
import { InstrumentBrowser } from "../../../instrument-browser"
import { InstrumentName } from "../../../track-list/components/InstrumentName"
import { useIsRhythmTrack } from "../../hooks/useIsRhythmTrack"
import { usePianoRoll } from "../../hooks/usePianoRoll"

export const InstrumentButton: FC = () => {
  const { selectedTrackId } = usePianoRoll()
  const isRhythmTrack = useIsRhythmTrack()
  const { programNumber, bankMSB, bankLSB } = useTrackPatch(selectedTrackId)
  const [isOpen, setOpen] = useState(false)

  const emoji = isRhythmTrack
    ? "🥁"
    : categoryEmojis[getCategoryIndex(programNumber)]

  return (
    <>
      <ToolbarButton
        onMouseDown={(e) => {
          e.preventDefault()
          setOpen(true)
        }}
      >
        <span style={{ marginRight: "0.5rem" }}>{emoji}</span>
        <span>
          <InstrumentName
            programNumber={programNumber}
            bankMSB={bankMSB}
            bankLSB={bankLSB}
            isRhythmTrack={isRhythmTrack}
          />
        </span>
      </ToolbarButton>
      <InstrumentBrowser
        isOpen={isOpen}
        onOpenChange={setOpen}
        trackId={selectedTrackId}
        showInsertButton={true}
      />
    </>
  )
}
