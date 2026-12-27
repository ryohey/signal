import type { FC } from "react"
import { useTickScroll } from "../../../hooks/useTickScroll"
import { useProgramChangeEvents } from "../hooks/useEventView"
import { InstrumentMark } from "./InstrumentMark"

export interface InstrumentLaneProps {
  width: number
}

export const InstrumentLane: FC<InstrumentLaneProps> = ({ width }) => {
  const { scrollLeft, transform } = useTickScroll()
  const programChangeEvents = useProgramChangeEvents()

  return (
    <div style={{ position: "absolute", top: "0.25rem", left: 0, width }}>
      <div style={{ position: "absolute", left: -scrollLeft }}>
        {programChangeEvents.map((e) => (
          <InstrumentMark key={e.id} event={e} transform={transform} />
        ))}
      </div>
    </div>
  )
}
