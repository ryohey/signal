import { css } from "@emotion/react"
import type { ComponentProps } from "react"

const iconButtonStyle = css`
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 999px;
  background: none;
  color: var(--color-text-secondary);
  cursor: pointer;

  &:hover {
    background: var(--color-highlight);
  }
`

export const IconButton = (props: ComponentProps<"button">) => (
  <button type="button" css={iconButtonStyle} {...props} />
)
