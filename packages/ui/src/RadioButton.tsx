import { css } from "@emotion/react"
import CircleIcon from "mdi-react/CircleIcon"
import type { FC, ReactNode } from "react"

const rowWrapperStyle = css`
  display: flex;
  padding: 0.5rem 0;
  align-items: flex-start;

  [data-radio-button] {
    border: 1px solid var(--color-divider);
  }

  &:hover [data-radio-button] {
    border-color: var(--color-text-secondary);
  }
`

export interface RadioButtonProps {
  label: ReactNode
  description?: ReactNode
  isSelected: boolean
  onClick: () => void
}

export const RadioButton: FC<RadioButtonProps> = ({
  label,
  description,
  isSelected,
  onClick,
}) => {
  return (
    <div css={rowWrapperStyle} onClick={onClick}>
      <div style={{ marginTop: "0.1rem", flexShrink: 0 }}>
        <div
          style={{
            display: "inline-flex",
            width: "1.25rem",
            height: "1.25rem",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 9999,
          }}
          data-radio-button
        >
          {isSelected && (
            <CircleIcon
              style={{
                fill: "var(--color-text)",
                width: "0.7rem",
                height: "0.7rem",
              }}
            />
          )}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          marginLeft: "0.5rem",
        }}
      >
        <span style={{ fontSize: "0.8rem", color: "var(--color-text)" }}>
          {label}
        </span>
        {description && (
          <span
            style={{
              fontSize: "0.75rem",
              color: "var(--color-text-secondary)",
              opacity: 0.7,
              marginTop: "0.15rem",
            }}
          >
            {description}
          </span>
        )}
      </div>
    </div>
  )
}
