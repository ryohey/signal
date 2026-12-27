import type { FC } from "react"
import { GraphAxis } from "../LineGraph/GraphAxis"
import { VelocityControlCanvas } from "./VelocityControlCanvas"

export interface PianoVelocityControlProps {
  width: number
  height: number
  axisWidth: number
}

const PianoVelocityControl: FC<PianoVelocityControlProps> = ({
  width,
  height,
  axisWidth,
}: PianoVelocityControlProps) => {
  return (
    <div style={{ display: "flex", position: "absolute", top: 0, left: 0 }}>
      <GraphAxis
        width={axisWidth}
        values={[1, 32, 64, 96, 127]}
        onClick={() => {}}
      />
      <VelocityControlCanvas width={width} height={height} />
    </div>
  )
}

export default PianoVelocityControl
