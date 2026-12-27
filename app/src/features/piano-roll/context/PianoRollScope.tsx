import { use } from "react"
import { BeatsProvider } from "../../../hooks/useBeats"
import { QuantizerProvider } from "../../../hooks/useQuantizer"
import { TickScrollProvider } from "../../../hooks/useTickScroll"
import { EventViewProvider } from "../hooks/useEventView"
import { PianoRollStoreContext } from "../hooks/usePianoRoll"

export function PianoRollScope({ children }: { children: React.ReactNode }) {
  const { quantizerScope, tickScrollScope, beatsScope } = use(
    PianoRollStoreContext,
  )
  return (
    <TickScrollProvider scope={tickScrollScope} minScaleX={0.15} maxScaleX={15}>
      <EventViewProvider>
        <QuantizerProvider scope={quantizerScope} quantize={8}>
          <BeatsProvider scope={beatsScope}>{children}</BeatsProvider>
        </QuantizerProvider>
      </EventViewProvider>
    </TickScrollProvider>
  )
}
