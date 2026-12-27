import type { FC } from "react"
import { useIsLandscape } from "../../hooks/useIsCompact"
import { CompactToolsSlot } from "./CompactTools"
import { CompactTransport } from "./CompactTransport"

/** What is below the editor on a phone in portrait, in reach of the thumbs. */
export const CompactFooter: FC = () => {
  if (useIsLandscape()) {
    return null
  }
  return (
    <>
      <CompactToolsSlot
        style={{
          justifyContent: "space-between",
          flexShrink: 0,
          padding: "0.125rem 0.5rem",
          background: "var(--color-background)",
          borderTop: "1px solid var(--color-divider)",
        }}
      />
      <CompactTransport />
    </>
  )
}
