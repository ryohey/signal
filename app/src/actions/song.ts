import {
  emptySong,
  type Song,
  type TrackId,
  UNASSIGNED_TRACK_ID,
} from "@signal-app/core"
import { useArrangeView } from "../features/arrange/hooks/useArrangeView"
import {
  usePianoRoll,
  usePianoRollSelectedTrackIndex,
  usePianoRollTickScroll,
  useSetPianoRollSelectedTrackIndex,
} from "../features/piano-roll/hooks/usePianoRoll"
import { useTrackList } from "../features/track-list/hooks/useTrackList"
import { useAutoSave } from "../hooks/useAutoSave"
import { useHistory } from "../hooks/useHistory"
import { usePlayer } from "../hooks/usePlayer"
import { useReplaceSong } from "../hooks/useReplaceSong"
import { useSongCallback } from "../hooks/useSongCallback"
import { useTrackMute } from "../hooks/useTrackMute"
import { downloadSongAsMidi } from "../midi/downloadSongAsMidi"
import { songFromFile } from "./file"

const openSongFile = async (input: HTMLInputElement): Promise<Song | null> => {
  if (input.files === null || input.files.length === 0) {
    return Promise.resolve(null)
  }

  const file = input.files[0]
  return await songFromFile(file)
}

export const useSetSong = () => {
  const replaceSong = useReplaceSong()
  const { clear: clearHistory } = useHistory()
  const { reset: resetTrackMute } = useTrackMute()
  const { stop, reset, setPosition, setLoop } = usePlayer()
  const { setOpen: setShowTrackList } = useTrackList()
  const {
    setNotGhostTrackIds,
    setSelection,
    setSelectedNoteIds,
    setSelectedTrackId,
  } = usePianoRoll()
  const { setScrollLeftInPixels } = usePianoRollTickScroll()

  const { setSelection: setArrangeSelection } = useArrangeView()

  return (newSong: Song) => {
    replaceSong(newSong)
    resetTrackMute()

    setScrollLeftInPixels(0)
    setNotGhostTrackIds(new Set())
    setShowTrackList(true)
    setSelection(null)
    setSelectedNoteIds([])
    setSelectedTrackId(
      newSong.tracks.find((t) => !t.isConductorTrack)?.id ??
        UNASSIGNED_TRACK_ID,
    )

    setArrangeSelection(null)

    clearHistory()

    stop()
    reset()
    setLoop(null)
    setPosition(0)
  }
}

export const useCreateSong = () => {
  const setSong = useSetSong()
  const { onUserExplicitAction } = useAutoSave()

  return () => {
    onUserExplicitAction()
    setSong(emptySong())
  }
}

export const useSaveSong = () => {
  const { onUserExplicitAction } = useAutoSave()

  const markSongAsSaved = useSongCallback((song) => {
    song.isSaved = true
  })
  const downloadSong = useSongCallback((song) => downloadSongAsMidi(song))

  return () => {
    markSongAsSaved()
    onUserExplicitAction()
    downloadSong()
  }
}

export const useOpenSong = () => {
  const setSong = useSetSong()
  const { onUserExplicitAction } = useAutoSave()

  return async (input: HTMLInputElement) => {
    const song = await openSongFile(input)
    if (song === null) {
      return
    }
    onUserExplicitAction()
    setSong(song)
  }
}

export const useRemoveTrack = () => {
  const pianoRollSelectedTrackIndex = usePianoRollSelectedTrackIndex()
  const setSelectedTrackIndex = useSetPianoRollSelectedTrackIndex()
  const { pushHistory } = useHistory()
  const {
    selectedTrackIndex: arrangeSelectedTrackIndex,
    setSelectedTrackIndex: setArrangeSelectedTrackIndex,
  } = useArrangeView()

  const canRemoveTrack = useSongCallback((song, trackId: TrackId) =>
    song.canRemoveTrack(trackId),
  )
  const removeTrack = useSongCallback((song, trackId: TrackId) =>
    song.removeTrack(trackId),
  )

  return (trackId: TrackId) => {
    if (!canRemoveTrack(trackId)) {
      return
    }
    pushHistory()
    const result = removeTrack(trackId)
    if (result === null) {
      return
    }
    const { lastTrackIndex } = result
    setSelectedTrackIndex(Math.min(pianoRollSelectedTrackIndex, lastTrackIndex))
    setArrangeSelectedTrackIndex(
      Math.min(arrangeSelectedTrackIndex, lastTrackIndex),
    )
  }
}

export const useSelectTrack = () => {
  const { setSelectedTrackId } = usePianoRoll()
  return setSelectedTrackId
}
