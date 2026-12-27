import { css } from "@emotion/react"
import type { ComponentProps } from "react"

const rowStyle = css`
  display: grid;
  grid-template-columns: 5em 1fr 5em 5em 5em;

  &[data-selected="true"] {
    background: var(--color-highlight);
  }
`

export const Row = (props: ComponentProps<"div">) => (
  <div css={rowStyle} {...props} />
)

const cellStyle = css`
  padding: 0.5rem;

  &:focus-within {
    background: var(--color-highlight);
  }
`

export const Cell = (props: ComponentProps<"div">) => (
  <div css={cellStyle} {...props} />
)
