import { range } from "lodash-es"
import type { FC } from "react"
import type { TempoCoordTransform } from "../entities/TempoCoordTransform"

interface TempoGraphAxisProps {
  width: number
  transform: TempoCoordTransform
  offset: number
}

export const TempoGraphAxis: FC<TempoGraphAxisProps> = ({
  width,
  transform,
  offset,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        height: "100%",
        background: "var(--color-background)",
        pointerEvents: "none",
        borderRight: "1px solid var(--color-divider)",
        boxShadow: "0px 0px 5px 0 rgba(0, 0, 0, 0.1)",
        width,
        top: offset,
      }}
    >
      <div style={{ position: "relative" }}>
        {range(30, transform.maxBPM, 30).map((t) => {
          const top = Math.round(transform.getY(t))
          return (
            <div
              key={t}
              style={{
                position: "absolute",
                textAlign: "right",
                width: "100%",
                paddingRight: "1em",
                boxSizing: "border-box",
                fontSize: "90%",
                marginTop: "-0.5em",
                top,
              }}
            >
              {t}
            </div>
          )
        })}
      </div>
    </div>
  )
}
