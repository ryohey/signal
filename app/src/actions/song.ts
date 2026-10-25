import { emptySong, type Song, type TrackId } from "@signal-app/core"
import { usePianoRoll } from "../features/piano-roll/hooks/usePianoRoll"
import { useAutoSave } from "../hooks/useAutoSave"
import { useHistory } from "../hooks/useHistory"
import { usePlayer } from "../hooks/usePlayer"
import { useSongCallback } from "../hooks/useSongCallback"
import { useTrackMute } from "../hooks/useTrackMute"
import { songStore } from "../services/services"
import { songFromFile } from "./file"

const openSongFile = async (input: HTMLInputElement): Promise<Song | null> => {
  if (input.files === null || input.files.length === 0) {
    return Promise.resolve(null)
  }

  const file = input.files[0]
  return await songFromFile(file)
}

export const useSetSong = () => {
  const { clear: clearHistory } = useHistory()
  const { reset: resetTrackMute } = useTrackMute()
  const { stop, reset, setPosition, setLoop } = usePlayer()

  return (newSong: Song) => {
    songStore.load(newSong)
    resetTrackMute()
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
  const { pushHistory } = useHistory()
  const { removeTrack: removeTrackMute } = useTrackMute()
  const canRemoveTrack = useSongCallback((song, trackId: TrackId) =>
    song.canRemoveTrack(trackId),
  )
  const removeTrack = useSongCallback((song, trackId: TrackId) => {
    song.removeTrack(trackId)
  })

  return (trackId: TrackId) => {
    if (!canRemoveTrack(trackId)) {
      return
    }
    pushHistory()
    removeTrack(trackId)
    // drop the mute and solo states so that a removed solo track does not silence the others
    removeTrackMute(trackId)
  }
}

export const useSelectTrack = () => {
  const { setSelectedTrackId } = usePianoRoll()
  return setSelectedTrackId
}
