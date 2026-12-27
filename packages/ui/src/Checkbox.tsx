import { css } from "@emotion/react"
import type { CSSProperties, ReactNode } from "react"
import { Label } from "./Label"

const checkboxStyle = css`
  appearance: none;
  display: grid;
  place-items: center;
  flex: none;
  margin: 0;
  width: 1.5rem;
  height: 1.5rem;
  border: 1px solid var(--color-divider);
  border-radius: 0.25rem;
  background: var(--color-background);

  &:hover {
    border-color: var(--color-text-secondary);
  }

  &:checked::before {
    content: "";
    width: 0.35rem;
    height: 0.65rem;
    border: solid var(--color-text);
    border-width: 0 2px 2px 0;
    transform: translateY(-0.08rem) rotate(45deg);
  }
`

interface CheckboxProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: ReactNode
  style?: CSSProperties
}

export const Checkbox = ({
  checked,
  onChange,
  label,
  style,
}: CheckboxProps) => (
  <Label
    style={{ display: "flex", alignItems: "center", gap: "0.5rem", ...style }}
  >
    <input
      type="checkbox"
      css={checkboxStyle}
      checked={checked}
      onChange={(e) => onChange(e.currentTarget.checked)}
    />
    <span>{label}</span>
  </Label>
)
