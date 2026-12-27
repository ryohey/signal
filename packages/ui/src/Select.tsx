import { css } from "@emotion/react"
import ArrowDropDown from "mdi-react/ArrowDropDownIcon"
import type { DetailedHTMLProps, FC } from "react"

const selectStyle = css`
  display: block;
  width: 100%;
  appearance: none;
  border: none;
  background: inherit;
  border: 1px solid var(--color-divider);
  border-radius: 0.25rem;
  height: 3rem;
  padding: 0 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  color: inherit;
  font-size: 1rem;
  font-family: inherit;
  outline: none;

  &:focus {
    border-color: var(--color-theme);
  }

  option {
    color: var(--color-text);
    background: var(--color-background);
  }
`

export const Select: FC<
  DetailedHTMLProps<
    React.SelectHTMLAttributes<HTMLSelectElement>,
    HTMLSelectElement
  >
> = (props) => (
  <div style={{ position: "relative" }}>
    <select css={selectStyle} {...props} />
    <ArrowDropDown
      style={{
        position: "absolute",
        right: "0.5rem",
        top: "0.8rem",
        pointerEvents: "none",
      }}
    />
  </div>
)
