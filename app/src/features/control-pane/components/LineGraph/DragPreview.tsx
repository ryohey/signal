import type { Point } from "@signal-app/geometry"
import type { CSSProperties } from "react"

export interface DragPreviewProps {
  start: Point
  end: Point
  scrollLeft: number
  width: number
  height: number
  color: string
  easing: (t: number) => number
}

const NUM_SAMPLES = 32

const getPoints = (start: Point, end: Point, easing: (t: number) => number) =>
  Array.from({ length: NUM_SAMPLES + 1 }, (_, i) => {
    const t = i / NUM_SAMPLES
    const x = start.x + t * (end.x - start.x)
    const y = start.y + easing(t) * (end.y - start.y)
    return `${x},${y}`
  }).join(" ")

export const DragPreview = ({
  start,
  end,
  scrollLeft,
  width,
  height,
  color,
  easing,
}: DragPreviewProps) => {
  const points = getPoints(start, end, easing)

  const style: CSSProperties = {
    position: "absolute",
    top: 0,
    left: 0,
    pointerEvents: "none",
  }

  return (
    <svg style={style} width={width} height={height} aria-hidden="true">
      <g transform={`translate(${-scrollLeft}, 0)`}>
        <polyline
          points={points}
          fill="none"
          stroke={color}
          strokeWidth={2}
          strokeDasharray="6 3"
        />
        <circle cx={start.x} cy={start.y} r={4} fill={color} />
        <circle cx={end.x} cy={end.y} r={4} fill={color} />
      </g>
    </svg>
  )
}
