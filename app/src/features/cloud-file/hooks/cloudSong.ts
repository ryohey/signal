import type { CloudSong } from "@signal-app/api"
import { type Song, songFromMidi, songToMidi } from "@signal-app/core"
import { FirebaseError } from "firebase/app"
import { auth } from "../../../firebase/firebase"
import { basename } from "../../../helpers/path"
import { useSongCallback } from "../../../hooks/useSongCallback"
import {
  cloudMidiRepository,
  cloudSongDataRepository,
  cloudSongRepository,
  userRepository,
} from "../../../services/repositories"

export const useLoadSong = () => {
  "use memo"
  return async (cloudSong: CloudSong) => {
    const songData = await cloudSongDataRepository.get(cloudSong.songDataId)
    const song = songFromMidi(songData)
    song.name = cloudSong.name
    song.cloudSongId = cloudSong.id
    song.cloudSongDataId = cloudSong.songDataId
    song.isSaved = true
    return song
  }
}

// null: there is no such song, or it belongs to somebody else
export const useLoadOwnSong = () => {
  "use memo"
  const loadSong = useLoadSong()
  return async (cloudSongId: string) => {
    const cloudSong = await getReadableSong(cloudSongId)
    if (cloudSong === null || cloudSong.userId !== auth.currentUser?.uid) {
      return null
    }
    return await loadSong(cloudSong)
  }
}

const getReadableSong = async (cloudSongId: string) => {
  try {
    return await cloudSongRepository.get(cloudSongId)
  } catch (e) {
    // Firestore also answers this for a song that does not exist
    if (e instanceof FirebaseError && e.code === "permission-denied") {
      return null
    }
    throw e
  }
}

const createSong = async (song: Song) => {
  const bytes = songToMidi(song)
  const songDataId = await cloudSongDataRepository.create({ data: bytes })
  const songId = await cloudSongRepository.create({
    name: song.name,
    songDataId: songDataId,
  })

  song.cloudSongDataId = songDataId
  song.cloudSongId = songId
  song.isSaved = true
}

const updateSong = async (song: Song) => {
  if (song.cloudSongId === null || song.cloudSongDataId === null) {
    throw new Error("This song is not loaded from the cloud")
  }

  const bytes = songToMidi(song)

  await cloudSongRepository.update(song.cloudSongId, {
    name: song.name,
  })

  await cloudSongDataRepository.update(song.cloudSongDataId, {
    data: bytes,
  })

  song.isSaved = true
}

export const useLoadSongFromExternalMidiFile = () => {
  "use memo"
  return async (midiFileUrl: string) => {
    const id = await cloudMidiRepository.storeMidiFile(midiFileUrl)
    const data = await cloudMidiRepository.get(id)
    const song = songFromMidi(data)
    song.name = basename(midiFileUrl) ?? ""
    song.isSaved = true
    return song
  }
}

const publishSong = async (song: Song) => {
  const user = await userRepository.getCurrentUser()
  if (user === null) {
    throw new Error("Failed to get current user, please re-sign in")
  }
  if (song.cloudSongId === null || song.cloudSongDataId === null) {
    throw new Error("This song is not saved in the cloud")
  }
  await cloudSongDataRepository.publish(song.cloudSongDataId)
  await cloudSongRepository.publish(song.cloudSongId, user)
}

const unpublishSong = async (song: Song) => {
  if (song.cloudSongId === null || song.cloudSongDataId === null) {
    throw new Error("This song is not loaded from the cloud")
  }
  await cloudSongDataRepository.unpublish(song.cloudSongDataId)
  await cloudSongRepository.unpublish(song.cloudSongId)
}

export const useCreateSong = () => useSongCallback(createSong)

export const useUpdateSong = () => useSongCallback(updateSong)

export const usePublishSong = () => useSongCallback(publishSong)

export const useUnpublishSong = () => useSongCallback(unpublishSong)
