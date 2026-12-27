import type { FC } from "react"
import { useAutoFocus } from "../../../hooks/useAutoFocus"
import { VerticalCanvas } from "./VerticalCanvas"
import { VerticalViewToolbar } from "./VerticalViewToolbar"

export const VerticalView: FC = () => {
  const ref = useAutoFocus<HTMLDivElement>()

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
      <VerticalViewToolbar />
      <VerticalCanvas />
    </div>
  )
}
