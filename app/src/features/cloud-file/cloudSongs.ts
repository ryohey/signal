import { type Song, songToMidi } from "@signal-app/core"
import { getCloud } from "../../services/cloud"
import { reportFailure } from "../../services/reportFailure"

/** An entry of the list of the user's songs */
export interface CloudSong {
  id: string
  name: string
  createdAt: Date
  updatedAt: Date
}

const songs = () => getCloud().api.songs

const toError = async (res: { text(): Promise<string> }) => {
  const text = await res.text()
  try {
    return new Error(JSON.parse(text).error)
  } catch {
    return new Error(text)
  }
}

const assertOk = async (res: { ok: boolean; text(): Promise<string> }) => {
  if (!res.ok) {
    throw await toError(res)
  }
}

const listPage = async (userId: string, cursor: string | null) => {
  const res = await reportFailure(
    getCloud().api.users[":id"].songs.$get({
      param: { id: userId },
      query: { limit: "100", ...(cursor !== null && { cursor }) },
    }),
  )
  if (!res.ok) {
    throw await toError(res)
  }
  return res.json()
}

export const listOwnSongs = async (): Promise<CloudSong[]> => {
  const account = await getCloud().auth.getAccount()
  if (account === null) {
    throw new Error("You must be logged in to get songs from the cloud")
  }
  const result: CloudSong[] = []
  let cursor: string | null = null
  do {
    const page: Awaited<ReturnType<typeof listPage>> = await listPage(
      account.id,
      cursor,
    )
    result.push(
      ...page.songs.map(({ id, name, createdAt, updatedAt }) => ({
        id,
        name,
        createdAt: new Date(createdAt),
        updatedAt: new Date(updatedAt),
      })),
    )
    cursor = page.nextCursor
  } while (cursor !== null)
  return result
}

/** null: there is no such song, or it is private and belongs to somebody else */
export const getCloudSong = async (id: string) => {
  const res = await reportFailure(songs()[":id"].$get({ param: { id } }))
  if (res.status === 404) {
    return null
  }
  if (!res.ok) {
    throw await toError(res)
  }
  return res.json()
}

export const getCloudSongMidi = async (id: string): Promise<Uint8Array> => {
  const res = await reportFailure(songs()[":id"].midi.$get({ param: { id } }))
  await assertOk(res)
  return new Uint8Array(await res.arrayBuffer())
}

const toForm = (song: Song) => ({
  name: song.name,
  midi: new File([new Uint8Array(songToMidi(song))], "song.mid", {
    type: "audio/midi",
  }),
})

export const createCloudSong = async (song: Song): Promise<string> => {
  const res = await reportFailure(songs().$post({ form: toForm(song) }))
  if (!res.ok) {
    throw await toError(res)
  }
  return (await res.json()).id
}

export const updateCloudSong = async (id: string, song: Song) =>
  assertOk(
    await reportFailure(
      songs()[":id"].$put({ param: { id }, form: toForm(song) }),
    ),
  )

export const deleteCloudSong = async (id: string) =>
  assertOk(await reportFailure(songs()[":id"].$delete({ param: { id } })))

export const publishCloudSong = async (id: string) =>
  assertOk(await reportFailure(songs()[":id"].publish.$post({ param: { id } })))

export const unpublishCloudSong = async (id: string) =>
  assertOk(
    await reportFailure(songs()[":id"].unpublish.$post({ param: { id } })),
  )

/** Loads a MIDI file of another site, which browsers do not allow themselves */
export const getExternalMidi = async (url: string): Promise<Uint8Array> => {
  const res = await reportFailure(getCloud().api.midi.$get({ query: { url } }))
  await assertOk(res)
  return new Uint8Array(await res.arrayBuffer())
}
