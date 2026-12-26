import type { ValueEventType } from "@signal-app/control-editor"
import type { FC } from "react"
import { usePianoRoll } from "../../piano-roll/hooks/usePianoRoll"
import { ControlEditorProvider } from "../context/ControlEditorProvider"
import { LyricsEditorProvider } from "../context/LyricsEditorProvider"
import { VelocityEditorProvider } from "../context/VelocityEditorProvider"
import { useControlPane } from "../hooks/useControlPane"
import { useControlPaneGlobalKeyboardShortcut } from "../hooks/useControlPaneGlobalKeyboardShortcut"
import { useControlPaneKeyboardShortcut } from "../hooks/useControlPaneKeyboardShortcut"
import { ControlLayout } from "./ControlLayout"
import { ControlEventValueDialog } from "./dialogs/ControlEventValueDialog"
import { ValueEventGraph } from "./Graph/ValueEventGraph"
import { LyricsControl } from "./LyricsControl/LyricsControl"
import { PencilModeSelector } from "./PencilModeSelector"
import PianoVelocityControl from "./VelocityControl/VelocityControl"

export interface ControlPaneProps {
  axisWidth: number
}

const VelocityGraph: FC<ControlPaneProps> = ({ axisWidth }) => {
  return (
    <VelocityEditorProvider>
      <ControlLayout
        axisWidth={axisWidth}
        pane="notes"
        content={(props) => <PianoVelocityControl {...props} />}
      />
    </VelocityEditorProvider>
  )
}

const LyricsLane: FC<ControlPaneProps> = ({ axisWidth }) => {
  return (
    <LyricsEditorProvider>
      <ControlLayout
        axisWidth={axisWidth}
        pane="notes"
        content={(props) => <LyricsControl {...props} />}
      />
    </LyricsEditorProvider>
  )
}

const ControllerGraph: FC<ControlPaneProps & { type: ValueEventType }> = ({
  axisWidth,
  type,
}) => {
  const { mouseMode } = usePianoRoll()
  const keyboardShortcutProps = useControlPaneKeyboardShortcut()
  useControlPaneGlobalKeyboardShortcut()

  const showPencilModeSelector = mouseMode === "pencil"

  return (
    <ControlLayout
      {...keyboardShortcutProps}
      axisWidth={axisWidth}
      pane="control"
      content={(props) => <ValueEventGraph {...props} type={type} />}
      toolbarTrailing={showPencilModeSelector && <PencilModeSelector />}
    />
  )
}

const ControlPaneWrapper: FC<ControlPaneProps> = (props) => {
  const { controlMode: mode } = useControlPane()

  switch (mode.type) {
    case "velocity":
      return <VelocityGraph {...props} />
    case "lyrics":
      return <LyricsLane {...props} />
    default:
      return (
        <ControlEditorProvider type={mode}>
          <ControllerGraph {...props} type={mode} />
          <ControlEventValueDialog type={mode} />
        </ControlEditorProvider>
      )
  }
}

export default ControlPaneWrapper
