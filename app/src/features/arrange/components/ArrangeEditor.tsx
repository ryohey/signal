import styled from "@emotion/styled"
import type { FC } from "react"
import { useAutoFocus } from "../../../hooks/useAutoFocus"
import { ArrangeEditorProvider } from "../context/ArrangeEditorProvider"
import { ArrangeViewScope } from "../hooks/useArrangeView"
import { useArrangeViewGlobalKeyboardShortcut } from "../hooks/useArrangeViewGlobalKeyboardShortcut"
import { useArrangeViewKeyboardShortcut } from "../hooks/useArrangeViewKeyboardShortcut"
import { ArrangeToolbar } from "./ArrangeToolbar"
import { ArrangeTransposeDialog } from "./ArrangeTransposeDialog"
import { ArrangeVelocityDialog } from "./ArrangeVelocityDialog"
import { ArrangeView } from "./ArrangeView"

const Container = styled.div`
  overflow: hidden;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  position: relative;
  outline: none;
`

const Content: FC = () => {
  "use memo"
  const keyboardShortcutProps = useArrangeViewKeyboardShortcut()
  const ref = useAutoFocus<HTMLDivElement>()

  useArrangeViewGlobalKeyboardShortcut()

  return (
    <>
      <Container {...keyboardShortcutProps} tabIndex={0} ref={ref}>
        <ArrangeToolbar />
        <ArrangeView />
      </Container>
      <ArrangeTransposeDialog />
      <ArrangeVelocityDialog />
    </>
  )
}

export const ArrangeEditor: FC = () => {
  "use memo"
  return (
    <ArrangeEditorProvider>
      <ArrangeViewScope>
        <Content />
      </ArrangeViewScope>
    </ArrangeEditorProvider>
  )
}
