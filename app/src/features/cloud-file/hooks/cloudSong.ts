import { type Song, songFromMidi } from "@signal-app/core"
import { basename } from "../../../helpers/path"
import { useSongCallback } from "../../../hooks/useSongCallback"
import { getCloud } from "../../../services/cloud"
import {
  type CloudSong,
  createCloudSong,
  getCloudSong,
  getCloudSongMidi,
  getExternalMidi,
  publishCloudSong,
  unpublishCloudSong,
  updateCloudSong,
} from "../cloudSongs"

export const useLoadSong = () => {
  "use memo"
  return async ({ id, name }: Pick<CloudSong, "id" | "name">) => {
    const song = songFromMidi(await getCloudSongMidi(id))
    song.name = name
    song.cloudSongId = id
    song.isSaved = true
    return song
  }
}

// null: there is no such song, or it belongs to somebody else
export const useLoadOwnSong = () => {
  "use memo"
  const loadSong = useLoadSong()
  return async (cloudSongId: string) => {
    const cloudSong = await getCloudSong(cloudSongId)
    const account = await getCloud().auth.getAccount()
    if (cloudSong === null || cloudSong.author.id !== account?.id) {
      return null
    }
    return await loadSong(cloudSong)
  }
}

const createSong = async (song: Song) => {
  song.cloudSongId = await createCloudSong(song)
  song.isSaved = true
}

const getCloudSongId = (song: Song) => {
  if (song.cloudSongId === null) {
    throw new Error("This song is not saved in the cloud")
  }
  return song.cloudSongId
}

const updateSong = async (song: Song) => {
  await updateCloudSong(getCloudSongId(song), song)
  song.isSaved = true
}

export const useLoadSongFromExternalMidiFile = () => {
  "use memo"
  return async (midiFileUrl: string) => {
    const song = songFromMidi(await getExternalMidi(midiFileUrl))
    song.name = basename(midiFileUrl) ?? ""
    song.isSaved = true
    return song
  }
}

const publishSong = (song: Song) => publishCloudSong(getCloudSongId(song))

const unpublishSong = (song: Song) => unpublishCloudSong(getCloudSongId(song))

export const useCreateSong = () => useSongCallback(createSong)

export const useUpdateSong = () => useSongCallback(updateSong)

export const usePublishSong = () => useSongCallback(publishSong)

export const useUnpublishSong = () => useSongCallback(unpublishSong)
