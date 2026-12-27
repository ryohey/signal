import { css } from "@emotion/react"
import type { ComponentProps } from "react"

const circleButtonStyle = css`
  outline: none;
  border: none;
  border-radius: 100%;
  margin: 0.25rem;
  padding: 0.4rem;
  color: var(--color-text);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  &:hover {
    background: var(--color-highlight);
  }

  svg {
    width: 1.2rem;
    height: 1.2rem;
  }
`

export const CircleButton = (props: ComponentProps<"div">) => (
  <div css={circleButtonStyle} {...props} />
)
