import type { VelocityEditor } from "@signal-app/velocity-editor"
import { createContext, use } from "react"

export const VelocityEditorContext = createContext<VelocityEditor | undefined>(
  undefined,
)

export function useVelocityEditor(): VelocityEditor {
  const velocityEditor = use(VelocityEditorContext)
  if (velocityEditor === undefined) {
    throw new Error(
      "useVelocityEditor must be used within a VelocityEditorProvider",
    )
  }
  return velocityEditor
}
