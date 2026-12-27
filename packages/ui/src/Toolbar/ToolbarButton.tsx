import { css } from "@emotion/react"
import type { ComponentProps } from "react"

const toolbarButtonStyle = css`
  -webkit-appearance: none;
  min-width: auto;
  padding: 0 0.8rem;
  color: var(--color-text);
  border: none;
  background: var(--color-background-dark);
  text-transform: none;
  height: 2rem;
  overflow: hidden;
  white-space: nowrap;
  display: flex;
  align-items: center;
  border-radius: 999px;
  cursor: pointer;
  outline: none;
  flex-shrink: 0;

  &:hover {
    background: var(--color-highlight);
  }

  &[data-selected="true"] {
    color: var(--color-on-surface);
    background: var(--color-theme);
  }
`

export const ToolbarButton = ({
  children,
  onMouseDown,
  selected = false,
  ...props
}: Omit<ComponentProps<"button">, "tabIndex"> & {
  selected?: boolean
}) => (
  <button
    type="button"
    css={toolbarButtonStyle}
    {...props}
    data-selected={selected}
    onMouseDown={(e) => {
      e.preventDefault()
      onMouseDown?.(e)
    }}
    tabIndex={-1}
  >
    {children}
  </button>
)
