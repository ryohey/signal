import styled from "@emotion/styled"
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

const Container = styled.div``

const RulerPosition = styled.div`
  position: absolute;
  height: var(--size-ruler-height);
  background: var(--color-background);
  border-bottom: 1px solid var(--color-divider);
`

const LeftTopSpace = styled(RulerPosition)``

export const PianoRollStage: FC<PianoRollStageProps> = ({
  width,
  height,
  keyWidth,
}) => {
  const { scrollTop } = useKeyScroll()

  return (
    <Container>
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
      <LeftTopSpace style={{ width: keyWidth }} />
      <RulerPosition style={{ left: keyWidth }}>
        <Ruler />
      </RulerPosition>
      <div
        style={{
          position: "absolute",
          top: Layout.rulerHeight,
          left: keyWidth,
        }}
      >
        <InstrumentLane width={width} />
      </div>
    </Container>
  )
}
