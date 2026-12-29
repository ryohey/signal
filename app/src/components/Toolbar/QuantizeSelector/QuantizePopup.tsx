import { css } from "@emotion/react"
import { Checkbox } from "@signal-app/ui"
import { Localized } from "../../../localize/useLocalization"
import { NumberPicker } from "./NumberPicker"

export interface QuantizePopupProps {
  value: number
  values: number[]
  triplet: boolean
  dotted: boolean
  id: string
  side: "top" | "bottom"
  onChangeValue: (value: number) => void
  onChangeTriplet: (value: boolean) => void
  onChangeDotted: (value: boolean) => void
}

const containerStyle = css`
  background: var(--color-background-secondary);
  border: 1px solid var(--color-popup-border);
  box-shadow: 0 1rem 3rem var(--color-shadow);
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  color: inherit;
  overflow: visible;

  &:popover-open {
    display: flex;
  }

  /* the class of the polyfill in index.tsx */
  &.\\:popover-open {
    display: flex;
  }

  @supports (top: anchor(bottom)) {
    position-anchor: --quantize;
    inset: auto;
    top: calc(anchor(bottom) + 1rem);
    left: clamp(6rem, anchor(center), 100vw - 6rem);
    margin: 0;
    translate: -50% 0;
  }

  /* above the selector at the bottom of a phone */
  &[data-side="top"] {
    @supports (top: anchor(bottom)) {
      top: auto;
      bottom: calc(anchor(top) + 1rem);
    }

    &::before {
      top: auto;
      bottom: -0.5rem;
    }
  }

  &::before {
    content: "";
    width: 1rem;
    height: 1rem;
    background: var(--color-background-secondary);
    position: absolute;
    top: -0.5rem;
    left: calc(50% - 0.5rem);
    transform: rotate(45deg);
  }

  .button-up {
    margin-bottom: -0.4rem;
  }

  .button-down {
    margin-top: -0.1rem;
  }
`

export function QuantizePopup({
  value = 8,
  values,
  triplet,
  dotted,
  onChangeValue,
  onChangeTriplet,
  onChangeDotted,
  id,
  side,
}: QuantizePopupProps) {
  const prevValue = () => {
    const index = Math.max(values.indexOf(value) - 1, 0)
    return values[index]
  }
  const nextValue = () => {
    const index = Math.min(values.indexOf(value) + 1, values.length - 1)
    return values[index]
  }

  return (
    <div id={id} data-side={side} popover="auto" css={containerStyle}>
      <NumberPicker
        value={value}
        prevValue={prevValue}
        nextValue={nextValue}
        onChange={onChangeValue}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          marginLeft: "1rem",
        }}
      >
        <Checkbox
          onChange={onChangeTriplet}
          checked={triplet}
          label={<Localized name="triplet" />}
          style={{ marginBottom: "0.5rem" }}
        />
        <Checkbox
          onChange={onChangeDotted}
          checked={dotted}
          label={<Localized name="dotted" />}
        />
      </div>
    </div>
  )
}
