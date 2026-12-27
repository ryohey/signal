import { css } from "@emotion/react"
import type { FC } from "react"

const valueStyle = css`
  padding: 0.3em;
  font-size: 90%;
  color: var(--color-text-secondary);

  &:hover {
    background: var(--color-highlight);
    cursor: default;
  }
`

export interface GraphAxisProps {
  width: number
  values: number[]
  valueFormatter?: (value: number) => string
  onClick: (value: number) => void
}

const defaultValueFormatter = (v: number) => v.toString()

export const GraphAxis: FC<GraphAxisProps> = ({
  width,
  values,
  valueFormatter = defaultValueFormatter,
  onClick,
}) => {
  return (
    <div
      style={{
        textAlign: "right",
        paddingRight: "0.3em",
        boxSizing: "border-box",
        width,
      }}
    >
      <div
        style={{
          position: "relative",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {values
          .slice()
          .reverse()
          .map((value) => (
            <div
              css={valueStyle}
              key={value}
              className="AxisValue"
              onClick={() => onClick(value)}
            >
              {valueFormatter(value)}
            </div>
          ))}
      </div>
    </div>
  )
}
