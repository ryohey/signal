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
import { useSong } from "../hooks/useSong"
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
  const { setSong } = useSong()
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
    setSong(newSong)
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

  const getTrackCount = useSongCallback((song) => song.tracks.length)
  const getNormalTrackCount = useSongCallback(
    (song) => song.tracks.filter((t) => !t.isConductorTrack).length,
  )
  const removeTrack = useSongCallback((song, trackId: TrackId) => {
    song.removeTrack(trackId)
  })

  return (trackId: TrackId) => {
    const trackCount = getTrackCount()
    if (getNormalTrackCount() <= 1) {
      // conductor track を除き、最後のトラックの場合
      // トラックがなくなるとエラーが出るので削除できなくする
      // For the last track except for Conductor Track
      // I can not delete it because there is an error when there is no track
      return
    }
    pushHistory()
    removeTrack(trackId)
    const maxTrackIndex = trackCount - 2
    setSelectedTrackIndex(Math.min(pianoRollSelectedTrackIndex, maxTrackIndex))
    setArrangeSelectedTrackIndex(
      Math.min(arrangeSelectedTrackIndex, maxTrackIndex),
    )
  }
}

export const useSelectTrack = () => {
  const { setSelectedTrackId } = usePianoRoll()
  return setSelectedTrackId
}
