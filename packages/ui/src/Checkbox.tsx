import { css } from "@emotion/react"
import { type CheckboxProps, Indicator, Root } from "@radix-ui/react-checkbox"
import Check from "mdi-react/CheckIcon"
import type { FC, ReactNode } from "react"
import { Label } from "./Label"

const rootStyle = css`
  border: 1px solid var(--color-divider);
  background-color: var(--color-background);
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 0.25rem;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    border-color: var(--color-text-secondary);
  }
`

export const Checkbox: FC<CheckboxProps & { label?: ReactNode }> = ({
  label,
  style,
  ...props
}) => (
  <Label style={{ display: "flex", alignItems: "center", ...style }}>
    <Root css={rootStyle} {...props}>
      <Indicator
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Check
          style={{ fill: "var(--color-text)", width: "1rem", height: "1rem" }}
        />
      </Indicator>
    </Root>
    <span style={{ marginLeft: "0.5rem" }}>{label}</span>
  </Label>
)
