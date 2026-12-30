import { css } from "@emotion/react"
import type { FC } from "react"
import { useIsLandscape } from "../../hooks/useIsCompact"
import { UpdateButton } from "../Update/UpdateButton"
import { CompactToolsSlot } from "./CompactTools"
import { CompactTransport } from "./CompactTransport"
import { HistoryButtons } from "./HistoryButtons"

const toolsStyle = css`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  padding: 0.125rem 0.25rem;
  background: var(--color-background);
  border-top: 1px solid var(--color-divider);
`

/** What is below the editor on a phone in portrait, in reach of the thumbs. */
export const CompactFooter: FC = () => {
  if (useIsLandscape()) {
    return null
  }
  return (
    <>
      <div css={toolsStyle}>
        <CompactToolsSlot style={{ flex: "1 1 auto", minWidth: 0 }} />
        <HistoryButtons />
        <UpdateButton />
      </div>
      <CompactTransport />
    </>
  )
}
