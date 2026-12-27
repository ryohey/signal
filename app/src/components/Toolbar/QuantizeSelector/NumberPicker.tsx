import { css } from "@emotion/react"
import KeyboardArrowDown from "mdi-react/KeyboardArrowDownIcon"
import KeyboardArrowUp from "mdi-react/KeyboardArrowUpIcon"
import type { FC } from "react"

export interface NumberPickerProps {
  value: number
  prevValue: () => number
  nextValue: () => number
  className?: string
  onChange: (v: number) => void
}

const containerStyle = css`
  display: flex;
  flex-direction: column;
  align-items: center;

  svg {
    color: var(--color-text-secondary);
  }

  svg:hover {
    color: var(--color-text);
  }
`

export const NumberPicker: FC<NumberPickerProps> = ({
  value,
  prevValue,
  nextValue,
  className,
  onChange,
}) => {
  function handleWheel(e: React.WheelEvent) {
    onChange(e.deltaY < 0 ? prevValue() : nextValue())
  }

  return (
    <div css={containerStyle} className={className}>
      <div className="button-up" onClick={() => onChange(nextValue())}>
        <KeyboardArrowUp />
      </div>
      <div
        style={{
          fontSize: "150%",
          fontFamily: "var(--font-mono)",
          background: "var(--color-background)",
          border: "1px solid var(--color-divider)",
          width: "2em",
          padding: "0.25em",
          textAlign: "center",
        }}
        onWheel={handleWheel}
      >
        {value}
      </div>
      <div className="button-down" onClick={() => onChange(prevValue())}>
        <KeyboardArrowDown />
      </div>
    </div>
  )
}
