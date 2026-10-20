import { createTempoEditor } from "@signal-app/tempo-editor"
import { useStore } from "jotai"
import { useMemo } from "react"
import { createBeatsScope } from "../../../hooks/useBeats"
import { createQuantizerScope } from "../../../hooks/useQuantizer"
import { useConductorTrackEditor } from "../../../hooks/useSongEditor"
import { createTickScrollScope } from "../../../hooks/useTickScroll"
import {
  TempoEditorContext,
  TempoEditorStoreContext,
} from "../hooks/useTempoEditor"

export function TempoEditorProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const store = useStore()

  const tempoEditorStore = useMemo(() => {
    // should match the order in TempoEditorScope
    const tickScrollScope = createTickScrollScope(store)
    const quantizerScope = createQuantizerScope(tickScrollScope)
    const beatsScope = createBeatsScope(quantizerScope)
    return {
      tickScrollScope,
      quantizerScope,
      beatsScope,
    }
  }, [store])

  const tempoEditor = useConductorTrackEditor(createTempoEditor)

  if (tempoEditor === undefined) {
    return <div>No conductor track found</div>
  }

  return (
    <TempoEditorContext value={tempoEditor}>
      <TempoEditorStoreContext value={tempoEditorStore}>
        {children}
      </TempoEditorStoreContext>
    </TempoEditorContext>
  )
}
