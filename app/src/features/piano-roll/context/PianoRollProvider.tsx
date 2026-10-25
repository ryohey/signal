import { UNASSIGNED_TRACK_ID } from "@signal-app/core"
import { createPianoRollEditor } from "@signal-app/pianoroll-editor"
import { useStore } from "jotai"
import { use, useEffect, useMemo } from "react"
import { createBeatsScope } from "../../../hooks/useBeats"
import { createQuantizerScope } from "../../../hooks/useQuantizer"
import {
  createTickScrollScope,
  useTickScroll,
} from "../../../hooks/useTickScroll"
import { useTrackEditor } from "../../../hooks/useTrackEditor"
import { useTrackSelector } from "../../../hooks/useTrackSelector"
import {
  midiMonitor,
  midiRecorder,
  player,
  songStore,
} from "../../../services/services"
import {
  PianoRollStoreContext,
  usePianoRoll,
  useResetSelectionOnControlPaneActive,
  useResetSelectionOnToolChange,
  useResetSelectionOnTrackChange,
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
  const { tickScrollScope } = use(PianoRollStoreContext)
  // read through the tick scroll scope so that resetForLoadedSong also resets the scroll position
  const {
    selectedTrackId,
    resetForLoadedSong,
    selectNeighborOfRemovedTrack,
    removeNotGhostTrackId,
  } = usePianoRoll(tickScrollScope)
  const { scrollToShowTick } = useTickScroll(tickScrollScope)
  const channel = useTrackSelector(selectedTrackId, (track) => track.channel)
  const pianoRollEditor = useTrackEditor(selectedTrackId, createPianoRollEditor)

  useResetSelectionOnTrackChange()
  useResetSelectionOnToolChange()
  useResetSelectionOnControlPaneActive()

  // select the first track initially and reset the view state when a new song is loaded
  useEffect(() => {
    resetForLoadedSong(songStore.song)
    return songStore.subscribeSongLoaded(resetForLoadedSong)
  }, [resetForLoadedSong])

  // select the neighboring track when the selected track is removed
  useEffect(
    () => songStore.subscribeTrackRemoved(selectNeighborOfRemovedTrack),
    [selectNeighborOfRemovedTrack],
  )

  // forget the ghost track setting of a removed track
  useEffect(
    () =>
      songStore.subscribeTrackRemoved(({ trackId }) =>
        removeNotGhostTrackId(trackId),
      ),
    [removeNotGhostTrackId],
  )

  // keep the playhead in sight when the player seeks
  useEffect(
    () => player.onSeek.subscribe(({ tick }) => scrollToShowTick(tick)),
    [scrollToShowTick],
  )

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
