import { createVelocityEditor } from "@signal-app/velocity-editor"
import type { FC, ReactNode } from "react"
import { useTrackEditor } from "../../../hooks/useTrackEditor"
import { usePianoRoll } from "../../piano-roll/hooks/usePianoRoll"
import { VelocityEditorContext } from "../hooks/useVelocityEditor"

export const VelocityEditorProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  "use no memo"
  const { selectedTrackId } = usePianoRoll()
  const velocityEditor = useTrackEditor(selectedTrackId, createVelocityEditor)

  if (velocityEditor === undefined) {
    return null
  }

  return (
    <VelocityEditorContext value={velocityEditor}>
      {children}
    </VelocityEditorContext>
  )
}
