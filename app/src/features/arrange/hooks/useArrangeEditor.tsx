import type { ArrangeEditor } from "@signal-app/arrange-editor"
import { createContext, use } from "react"

export const ArrangeEditorContext = createContext<ArrangeEditor | undefined>(
  undefined,
)

export function useArrangeEditor(): ArrangeEditor {
  const arrangeEditor = use(ArrangeEditorContext)
  if (arrangeEditor === undefined) {
    throw new Error(
      "useArrangeEditor must be used within an ArrangeEditorProvider",
    )
  }
  return arrangeEditor
}
