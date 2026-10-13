import { useKeyboardShortcut } from "../../../hooks/useKeyboardShortcut"
import { useSongCallback } from "../../../hooks/useSongCallback"
import {
  useToggleTrackMute,
  useToggleTrackSolo,
} from "../../../hooks/useTrackMute"
import { useSelectAllNotes } from "./selection"
import { useNoteCoordTransform } from "./useNoteCoordTransform"
import {
  usePianoRoll,
  usePianoRollSelectedTrackIndex,
  useSetPianoRollSelectedTrackIndex,
} from "./usePianoRoll"
import { useToggleGhost } from "./useToggleGhost"

const SCROLL_DELTA = 24

const useToggleMute = () => {
  const toggleMute = useToggleTrackMute()
  const { selectedTrackId } = usePianoRoll()

  return () => toggleMute(selectedTrackId)
}

const useToggleSolo = () => {
  const toggleSolo = useToggleTrackSolo()
  const { selectedTrackId } = usePianoRoll()

  return () => toggleSolo(selectedTrackId)
}

const useNextTrack = () => {
  const selectedTrackIndex = usePianoRollSelectedTrackIndex()
  const setSelectedTrackIndex = useSetPianoRollSelectedTrackIndex()
  const getTrackCount = useSongCallback((song) => song.tracks.length)

  return () => {
    setSelectedTrackIndex(Math.min(selectedTrackIndex + 1, getTrackCount() - 1))
  }
}

const usePreviousTrack = () => {
  const selectedTrackIndex = usePianoRollSelectedTrackIndex()
  const setSelectedTrackIndex = useSetPianoRollSelectedTrackIndex()

  return () => {
    setSelectedTrackIndex(Math.max(selectedTrackIndex - 1, 1))
  }
}

export const usePianoRollKeyboardShortcut = () => {
  const { setMouseMode } = usePianoRoll()
  const { scrollBy } = useNoteCoordTransform()
  const selectAllNotes = useSelectAllNotes()
  const nextTrack = useNextTrack()
  const previousTrack = usePreviousTrack()
  const toggleSolo = useToggleSolo()
  const toggleMute = useToggleMute()
  const toggleGhost = useToggleGhost()

  const actions = [
    {
      code: "ArrowUp",
      metaKey: true,
      run: () => scrollBy(0, SCROLL_DELTA),
    },
    {
      code: "ArrowDown",
      metaKey: true,
      run: () => scrollBy(0, -SCROLL_DELTA),
    },
    {
      code: "ArrowRight",
      metaKey: true,
      run: () => scrollBy(-SCROLL_DELTA, 0),
    },
    {
      code: "ArrowLeft",
      metaKey: true,
      run: () => scrollBy(SCROLL_DELTA, 0),
    },
    {
      code: "Digit1",
      run: () => setMouseMode("pencil"),
    },
    {
      code: "Digit2",
      run: () => setMouseMode("selection"),
    },
    {
      code: "KeyA",
      metaKey: true,
      run: selectAllNotes,
    },
    // Next track (S)
    { code: "KeyS", run: nextTrack },
    // Previous track (W)
    { code: "KeyW", run: previousTrack },
    // Toggle solo (N)
    { code: "KeyN", run: toggleSolo },
    // Toggle mute (M)
    { code: "KeyM", run: toggleMute },
    // Toggle ghost (,)
    { code: "Comma", run: toggleGhost },
  ]

  return useKeyboardShortcut({
    actions,
  })
}
