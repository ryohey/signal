import type { FC } from "react"
import { useAutoFocus } from "../../../hooks/useAutoFocus"
import { useIsCompact, useIsLandscape } from "../../../hooks/useIsCompact"
import { ArrangeEditorProvider } from "../context/ArrangeEditorProvider"
import { ArrangeViewScope } from "../hooks/useArrangeView"
import { useArrangeViewGlobalKeyboardShortcut } from "../hooks/useArrangeViewGlobalKeyboardShortcut"
import { useArrangeViewKeyboardShortcut } from "../hooks/useArrangeViewKeyboardShortcut"
import { ArrangeEditMenu } from "./ArrangeEditMenu"
import { ArrangeHumanizeDialog } from "./ArrangeHumanizeDialog"
import { ArrangeToolbar } from "./ArrangeToolbar"
import { ArrangeTransposeDialog } from "./ArrangeTransposeDialog"
import { ArrangeVelocityDialog } from "./ArrangeVelocityDialog"
import { ArrangeView } from "./ArrangeView"

const Content: FC = () => {
  const keyboardShortcutProps = useArrangeViewKeyboardShortcut()
  const ref = useAutoFocus<HTMLDivElement>()

  useArrangeViewGlobalKeyboardShortcut()
  const isCompact = useIsCompact()
  const isLandscape = useIsLandscape()

  return (
    <>
      <ArrangeEditMenu />
      <div
        style={{
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
          position: "relative",
          outline: "none",
        }}
        {...keyboardShortcutProps}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: The editor needs focus to receive keyboard shortcuts.
        tabIndex={0}
        ref={ref}
      >
        {!isCompact && <ArrangeToolbar />}
        <ArrangeView />
        {isCompact && !isLandscape && <ArrangeToolbar />}
      </div>
      <ArrangeTransposeDialog />
      <ArrangeVelocityDialog />
      <ArrangeHumanizeDialog />
    </>
  )
}

export const ArrangeEditor: FC = () => {
  return (
    <ArrangeEditorProvider>
      <ArrangeViewScope>
        <Content />
      </ArrangeViewScope>
    </ArrangeEditorProvider>
  )
}
