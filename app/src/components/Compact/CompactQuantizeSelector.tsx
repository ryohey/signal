import { css } from "@emotion/react"
import type { FC } from "react"
import { useIsLandscape } from "../../hooks/useIsCompact"
import { QuantizeSelector } from "../Toolbar/QuantizeSelector/QuantizeSelector"

// As high as the buttons next to it
const containerStyle = css`
  margin-left: 0.5rem;

  button {
    height: 2.5rem;
    min-width: 2.75rem;
    justify-content: center;
  }
`

export const CompactQuantizeSelector: FC = () => {
  const isLandscape = useIsLandscape()
  return (
    <div css={containerStyle}>
      <QuantizeSelector side={isLandscape ? "bottom" : "top"} />
    </div>
  )
}
