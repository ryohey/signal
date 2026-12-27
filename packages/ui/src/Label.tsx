import { css } from "@emotion/react"
import type { ComponentProps } from "react"

const labelStyle = css`
  display: block;
  color: var(--color-text-secondary);
  font-size: 0.8rem;
  font-family: inherit;

  & > * {
    margin-top: 0.2rem;
  }
`

export const Label = ({
  children,
  htmlFor,
  ...props
}: ComponentProps<"label">) => (
  <label htmlFor={htmlFor} css={labelStyle} {...props}>
    {children}
  </label>
)
