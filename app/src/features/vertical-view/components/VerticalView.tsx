import type { FC } from "react"
import { useAutoFocus } from "../../../hooks/useAutoFocus"
import { useIsCompact } from "../../../hooks/useIsCompact"
import { VerticalCanvas } from "./VerticalCanvas"
import {
  VerticalViewCompactTools,
  VerticalViewToolbar,
} from "./VerticalViewToolbar"

export const VerticalView: FC = () => {
  const ref = useAutoFocus<HTMLDivElement>()
  const isCompact = useIsCompact()

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        flexGrow: 1,
        overflow: "hidden",
        outline: "none",
      }}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: The editor needs focus to receive keyboard shortcuts.
      tabIndex={0}
      ref={ref}
    >
      {isCompact ? <VerticalViewCompactTools /> : <VerticalViewToolbar />}
      <VerticalCanvas />
    </div>
  )
}
