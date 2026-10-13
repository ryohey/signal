import {
  createControlEditor,
  type ValueEventType,
} from "@signal-app/control-editor"
import type { FC, ReactNode } from "react"
import { useTrackEditor } from "../../../hooks/useTrackEditor"
import { usePianoRoll } from "../../piano-roll/hooks/usePianoRoll"
import { ControlEditorContext } from "../hooks/useControlEditor"

export const ControlEditorProvider: FC<{
  type: ValueEventType
  children: ReactNode
}> = ({ type, children }) => {
  "use no memo"
  const { selectedTrackId } = usePianoRoll()
  const controlEditor = useTrackEditor(
    selectedTrackId,
    createControlEditor,
    type,
  )

  if (controlEditor === undefined) {
    return null
  }

  return (
    <ControlEditorContext value={controlEditor}>
      {children}
    </ControlEditorContext>
  )
}
