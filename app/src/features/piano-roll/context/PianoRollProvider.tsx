import { UNASSIGNED_TRACK_ID } from "@signal-app/core"
import { createPianoRollEditor } from "@signal-app/pianoroll-editor"
import { useAtom, useSetAtom, useStore } from "jotai"
import { use, useEffect, useMemo } from "react"
import { createBeatsScope } from "../../../hooks/useBeats"
import { createQuantizerScope } from "../../../hooks/useQuantizer"
import { createTickScrollScope } from "../../../hooks/useTickScroll"
import { useTrackEditor } from "../../../hooks/useTrackEditor"
import { useTrackSelector } from "../../../hooks/useTrackSelector"
import {
  midiMonitor,
  midiRecorder,
  songStore,
} from "../../../services/services"
import {
  PianoRollStoreContext,
  resetForLoadedSongAtom,
  resetSelectionEffectAtom,
  selectNeighborOnTrackRemovedEffectAtom,
  usePianoRoll,
} from "../hooks/usePianoRoll"
import { PianoRollEditorProvider } from "../hooks/usePianoRollEditor"

export function PianoRollProvider({ children }: { children: React.ReactNode }) {
  const store = useStore()

  const pianoRollStore = useMemo(() => {
    // should match the order in PianoRollScope
    const tickScrollScope = createTickScrollScope(store)
    const quantizerScope = createQuantizerScope(tickScrollScope)
    const beatsScope = createBeatsScope(quantizerScope)
    return {
      quantizerScope,
      tickScrollScope,
      beatsScope,
    }
  }, [store])

  return (
    <PianoRollStoreContext value={pianoRollStore}>
      <PianoRollProviderInner>{children}</PianoRollProviderInner>
    </PianoRollStoreContext>
  )
}

function PianoRollProviderInner({ children }: { children: React.ReactNode }) {
  const store = useStore()
  const { selectedTrackId } = usePianoRoll()
  const { tickScrollScope } = use(PianoRollStoreContext)
  const resetForLoadedSong = useSetAtom(resetForLoadedSongAtom, {
    store: tickScrollScope,
  })
  const channel = useTrackSelector(selectedTrackId, (track) => track.channel)
  const pianoRollEditor = useTrackEditor(selectedTrackId, createPianoRollEditor)

  useAtom(resetSelectionEffectAtom, { store })
  useAtom(selectNeighborOnTrackRemovedEffectAtom, { store })

  // select the first track initially and reset the view state when a new song is loaded
  useEffect(() => {
    resetForLoadedSong(songStore.song)
    return songStore.subscribeSongLoaded(resetForLoadedSong)
  }, [resetForLoadedSong])

  // sync MIDIMonitor channel with selected track
  useEffect(() => {
    midiMonitor.channel = channel ?? 0
  }, [channel])

  // sync MIDIRecorder trackId with selected track
  useEffect(() => {
    midiRecorder.trackId = selectedTrackId ?? UNASSIGNED_TRACK_ID
  }, [selectedTrackId])

  if (pianoRollEditor === undefined) {
    return null
  }

  return (
    <PianoRollEditorProvider value={pianoRollEditor}>
      {children}
    </PianoRollEditorProvider>
  )
}
