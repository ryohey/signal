import { css } from "@emotion/react"
import {
  type SliderProps as Props,
  Range,
  Root,
  Thumb,
  Track,
} from "@radix-ui/react-slider"
import type { FC } from "react"

export type SliderProps = Omit<
  Props,
  "value" | "onValueChange" | "onChange" | "defaultValue"
> & {
  value: number
  defaultValue?: number
  onChange: (value: number) => void
  marks?: number[]
}

const thumbStyle = css`
  display: block;
  width: 0.75rem;
  height: 0.75rem;
  background-color: var(--color-text);
  box-shadow: 0 0.1rem 1rem var(--color-shadow);
  border-radius: 999px;

  &:hover {
    background-color: var(--color-text-secondary);
  }

  &:focus {
    outline: none;
  }
`

export const Slider: FC<SliderProps> = ({
  value,
  onChange,
  defaultValue,
  marks,
  style,
  ...props
}) => (
  <Root
    style={{
      position: "relative",
      display: "flex",
      flexGrow: 1,
      alignItems: "center",
      userSelect: "none",
      touchAction: "none",
      height: "2rem",
      ...style,
    }}
    value={[value]}
    {...(defaultValue !== undefined && { defaultValue: [defaultValue] })}
    onValueChange={(value) => onChange(value[0])}
    {...props}
  >
    <Track
      style={{
        backgroundColor: "var(--color-text-tertiary)",
        position: "relative",
        flexGrow: 1,
        borderRadius: 9999,
        height: "0.1rem",
      }}
    >
      <Range
        style={{
          position: "absolute",
          backgroundColor: "var(--color-text)",
          borderRadius: 9999,
          height: "100%",
        }}
      />
      {marks?.map((value, index) => (
        <div
          key={index}
          style={{
            width: "0.1rem",
            height: "100%",
            position: "absolute",
            backgroundColor: "var(--color-text)",
            left: `${(value / (props.max ?? 100)) * 100}%`,
          }}
        />
      ))}
    </Track>
    <Thumb css={thumbStyle} tabIndex={-1} />
  </Root>
)
