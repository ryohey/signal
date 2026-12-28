import type { FC } from "react"
import { useAutoFocus } from "../../../hooks/useAutoFocus"
import { useIsCompact } from "../../../hooks/useIsCompact"
import { TempoEditorScope } from "../hooks/useTempoEditor"
import { useTempoEditorGlobalKeyboardShortcut } from "../hooks/useTempoEditorGlobalKeyboardShortcut"
import { useTempoEditorKeyboardShortcut } from "../hooks/useTempoEditorKeyboardShortcut"
import { TempoCompactTools } from "./TempoCompactTools"
import { TempoEditMenu } from "./TempoEditMenu"
import { TempoGraph } from "./TempoGraph"
import { TempoGraphToolbar } from "./toolbar/TempoGraphToolbar"

const Content: FC = () => {
  const keyboardShortcutProps = useTempoEditorKeyboardShortcut()
  const ref = useAutoFocus<HTMLDivElement>()
  const isCompact = useIsCompact()

  useTempoEditorGlobalKeyboardShortcut()

  return (
    <>
      <TempoEditMenu />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
          overflow: "hidden",
          outline: "none",
        }}
        {...keyboardShortcutProps}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: The editor needs focus to receive keyboard shortcuts.
        tabIndex={0}
        ref={ref}
      >
        {isCompact ? <TempoCompactTools /> : <TempoGraphToolbar />}
        <TempoGraph />
      </div>
    </>
  )
}

export const TempoEditor: FC = () => {
  return (
    <TempoEditorScope>
      <Content />
    </TempoEditorScope>
  )
}
