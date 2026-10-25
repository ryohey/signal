import { createTempoEditor } from "@signal-app/tempo-editor"
import { useStore } from "jotai"
import { useEffect, useMemo } from "react"
import { createBeatsScope } from "../../../hooks/useBeats"
import { createQuantizerScope } from "../../../hooks/useQuantizer"
import { useConductorTrackEditor } from "../../../hooks/useSongEditor"
import {
  createTickScrollScope,
  useTickScroll,
} from "../../../hooks/useTickScroll"
import { player } from "../../../services/services"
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

  const { scrollToShowTick } = useTickScroll(tempoEditorStore.tickScrollScope)

  // keep the playhead in sight when the player seeks
  useEffect(
    () => player.onSeek.subscribe(({ tick }) => scrollToShowTick(tick)),
    [scrollToShowTick],
  )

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
