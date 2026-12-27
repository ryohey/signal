import type { FC } from "react"
import { Layout } from "../../../Constants"
import { Ruler } from "../../ruler"
import { useKeyScroll } from "../hooks/useKeyScroll"
import { PianoRollCanvas } from "./canvas/PianoRollCanvas"
import { InstrumentLane } from "./InstrumentLane"
import { PianoKeys } from "./PianoKeys"

export interface PianoRollStageProps {
  width: number
  height: number
  keyWidth: number
}

const rulerPositionStyle = {
  position: "absolute",
  height: "var(--size-ruler-height)",
  background: "var(--color-background)",
  borderBottom: "1px solid var(--color-divider)",
} as const

export const PianoRollStage: FC<PianoRollStageProps> = ({
  width,
  height,
  keyWidth,
}) => {
  const { scrollTop } = useKeyScroll()

  return (
    <div>
      <div
        style={{
          position: "absolute",
          top: Layout.rulerHeight,
          left: keyWidth,
        }}
      >
        <PianoRollCanvas width={width} height={height - Layout.rulerHeight} />
      </div>
      <div
        style={{ position: "absolute", top: -scrollTop + Layout.rulerHeight }}
      >
        <PianoKeys width={keyWidth} />
      </div>
      <div style={{ ...rulerPositionStyle, width: keyWidth }} />
      <div style={{ ...rulerPositionStyle, left: keyWidth }}>
        <Ruler />
      </div>
      <div
        style={{
          position: "absolute",
          top: Layout.rulerHeight,
          left: keyWidth,
        }}
      >
        <InstrumentLane width={width} />
      </div>
    </div>
  )
}
