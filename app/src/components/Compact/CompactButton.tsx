import { css } from "@emotion/react"
import type { ComponentProps } from "react"

const style = css`
  -webkit-appearance: none;
  border: none;
  outline: none;
  background: transparent;
  color: var(--color-text);
  min-width: 2.75rem;
  height: 2.75rem;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.5rem;
  flex-shrink: 0;

  svg {
    width: 1.4rem;
    height: 1.4rem;
    fill: currentColor;
  }

  &:disabled {
    opacity: 0.3;
  }

  &[data-selected="true"] {
    color: var(--color-on-surface);
    background: var(--color-theme);
  }
`

export const CompactButton = ({
  selected = false,
  ...props
}: ComponentProps<"button"> & { selected?: boolean }) => (
  <button
    type="button"
    css={style}
    tabIndex={-1}
    data-selected={selected}
    {...props}
  />
)
