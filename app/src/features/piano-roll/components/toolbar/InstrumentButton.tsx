import { ToolbarButton } from "@signal-app/ui"
import { type FC, useState } from "react"
import { InstrumentIcon } from "../../../../components/InstrumentIcon"
import { useTrackPatch } from "../../../../hooks/useTrackPatch"
import { InstrumentBrowser } from "../../../instrument-browser"
import { InstrumentName } from "../../../track-list/components/InstrumentName"
import { useIsRhythmTrack } from "../../hooks/useIsRhythmTrack"
import { usePianoRoll } from "../../hooks/usePianoRoll"

export const InstrumentButton: FC = () => {
  const { selectedTrackId } = usePianoRoll()
  const isRhythmTrack = useIsRhythmTrack()
  const { programNumber, bankMSB, bankLSB, sf1 } =
    useTrackPatch(selectedTrackId)
  const [isOpen, setOpen] = useState(false)

  return (
    <>
      <ToolbarButton
        onMouseDown={(e) => {
          e.preventDefault()
          setOpen(true)
        }}
      >
        <span style={{ marginRight: "0.5rem" }}>
          <InstrumentIcon
            programNumber={programNumber}
            isRhythmTrack={isRhythmTrack}
          />
        </span>
        <span>
          <InstrumentName
            programNumber={programNumber}
            bankMSB={bankMSB}
            bankLSB={bankLSB}
            sf1={sf1}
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
