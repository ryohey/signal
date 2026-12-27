import { css } from "@emotion/react"
import type { ComponentProps } from "react"

const touchButtonStyle = css`
  -webkit-appearance: none;
  /* gives way when a row is full on a very narrow phone */
  flex: 0 1 auto;
  width: 2.75rem;
  min-width: 2.25rem;
  height: 2.75rem;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 0.5rem;
  background: transparent;
  color: var(--color-text);
  font-family: inherit;
  font-size: 0.8125rem;
  white-space: nowrap;
  outline: none;

  > svg {
    width: 1.4rem;
    height: 1.4rem;
    fill: currentColor;
  }

  &:active {
    background: var(--color-highlight);
  }

  &:disabled {
    opacity: 0.3;
  }

  &[data-selected="true"] {
    color: var(--color-on-surface);
    background: var(--color-theme);
  }
`

/** A button of a toolbar on a phone, large enough for a finger. */
export const TouchButton = ({
  selected = false,
  onMouseDown,
  ...props
}: Omit<ComponentProps<"button">, "tabIndex"> & { selected?: boolean }) => (
  <button
    type="button"
    css={touchButtonStyle}
    {...props}
    data-selected={selected}
    // Leaves the focus in the editor
    onMouseDown={(e) => {
      e.preventDefault()
      onMouseDown?.(e)
    }}
    tabIndex={-1}
  />
)
