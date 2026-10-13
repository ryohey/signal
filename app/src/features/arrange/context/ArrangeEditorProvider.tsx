import { createArrangeEditor } from "@signal-app/arrange-editor"
import type { FC, ReactNode } from "react"
import { useSongEditor } from "../../../hooks/useSongEditor"
import { ArrangeEditorContext } from "../hooks/useArrangeEditor"

export const ArrangeEditorProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const arrangeEditor = useSongEditor(createArrangeEditor)

  if (arrangeEditor === undefined) {
    return null
  }

  return (
    <ArrangeEditorContext value={arrangeEditor}>
      {children}
    </ArrangeEditorContext>
  )
}
