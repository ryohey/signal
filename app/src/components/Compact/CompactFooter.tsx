import type { FC } from "react"
import { useIsLandscape } from "../../hooks/useIsCompact"
import { CompactTransport } from "./CompactTransport"

/** What is below the editor on a phone in portrait, in reach of the thumbs. */
export const CompactFooter: FC = () => {
  if (useIsLandscape()) {
    return null
  }
  return <CompactTransport />
}
